import { put } from '@vercel/blob';
import { createTimingTracker } from '@/banner/api/shared';
import { drawStandardBanner } from '@/banner/api/standardBanner';
import { repeatRequest } from '@/utils/bannerSetup';
import SupabaseUtils from '@/utils/supabaseUtils';
import { within } from './within';
import {
  BLOB_MS,
  canShowcase,
  deleteShowcaseFile,
  readShowcase,
  removeShowcaseImage,
  showcasePath,
  showcaseRows,
} from './showcase';

const SHOWN_BACKGROUNDS = ['library', 'procedural', 'monochromatic'];

/**
 * The banner drawn again from its options, for everyone to see: never the user's own file, and no image they gave. Null
 * when it can't be shown. Throws when Trailhead gives no answer.
 */
async function drawForShowcase(options, { username, thUserId }) {
  const saved = SupabaseUtils.sanitizeThbOptions(options);
  // On the options as sent: readSetup() turns a missing upload into the default background
  if (!SHOWN_BACKGROUNDS.includes(saved?.backgroundKind)) return null;
  const request = repeatRequest({ thb_options: saved }, username);
  if (!request) return null;
  const { invalid, unavailable, imageUrl, profileData } = await drawStandardBanner(request, {
    timings: createTimingTracker(),
    preview: true,
  });
  if (unavailable) throw new Error(invalid);
  // Private now, or the username is someone else's
  if (invalid || profileData.id !== thUserId) return null;
  return Buffer.from(imageUrl.split(',')[1], 'base64');
}

/**
 * Puts the account's newest banner on the home page when the showcase is on, or takes the previous one off when this one
 * can't be shown.
 * @param {{ userId: string|null, thUserId: string|undefined, options: Object }} banner - `options`: those of the banner
 *   API, or a `banners` row's `thb_options`
 * @returns {Promise<boolean>} whether this banner is there now
 */
export async function refreshShowcase({ userId, thUserId, options }) {
  if (!userId || !thUserId || !canShowcase()) return false;
  const startedAt = new Date();
  const showcase = await readShowcase(userId);
  if (showcase?.thUserId !== thUserId) return false;
  const { imageId } = showcase;

  const image = await drawForShowcase(options, showcase);
  if (!image) {
    await removeShowcaseImage(userId, imageId);
    return false;
  }

  // Turned off, or a newer banner is already there
  const current = await readShowcase(userId);
  if (current?.imageId !== imageId || new Date(current.updatedAt) > startedAt) return false;

  let file;
  try {
    file = await within(BLOB_MS, (abortSignal) =>
      put(showcasePath(imageId), image, {
        access: 'public',
        contentType: 'image/webp',
        allowOverwrite: true,
        cacheControlMaxAge: 60,
        abortSignal,
      })
    );
  } catch (error) {
    // Blob may have stored it without answering in time
    await removeShowcaseImage(userId, imageId);
    throw error;
  }
  const { data, error } = await showcaseRows()
    .update({ image_url: file.url, image_updated_at: startedAt.toISOString() })
    .eq('user_id', userId)
    .eq('image_id', imageId)
    .eq('enabled', true)
    .select('user_id');
  if (error) throw new Error(error.message);
  // Turned off or account deleted during the upload: their deletion may have missed this file
  if (data.length === 0) await deleteShowcaseFile(imageId);
  return data.length > 0;
}
