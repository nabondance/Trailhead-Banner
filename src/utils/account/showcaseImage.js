import { del, put } from '@vercel/blob';
import { createTimingTracker } from '@/banner/api/shared';
import { drawStandardBanner } from '@/banner/api/standardBanner';
import { repeatRequest } from '@/utils/bannerSetup';
import SupabaseUtils from '@/utils/supabaseUtils';
import { within } from './within';
import {
  BLOB_MS,
  canShowcase,
  deleteShowcaseFiles,
  readShowcase,
  setShowcaseImage,
  showcasePath,
  SHOWN_DAYS,
  stopShowcase,
} from './showcase';

const SHOWN_BACKGROUNDS = ['library', 'procedural', 'monochromatic'];

const notShown = (reason) => {
  console.warn('[Account] Showcase left without an image:', reason);
  return null;
};

/**
 * The banner drawn again from its options, for everyone to see: never the user's own file, and no image they gave. Null
 * when it can't be shown. Throws when Trailhead gives no answer.
 */
async function drawForShowcase(options, { username, thUserId }) {
  const saved = SupabaseUtils.sanitizeThbOptions(options);
  // On the options as sent: readSetup() turns a missing upload into the default background
  if (!SHOWN_BACKGROUNDS.includes(saved?.backgroundKind)) return notShown(`background ${saved?.backgroundKind}`);
  const request = repeatRequest({ thb_options: saved }, username);
  if (!request) return notShown('own image');
  const { invalid, unavailable, imageUrl, profileData } = await drawStandardBanner(request, {
    timings: createTimingTracker(),
    preview: true,
  });
  if (unavailable) throw new Error(invalid);
  // Private now, or the username is someone else's
  if (invalid) return notShown(invalid);
  if (profileData.id !== thUserId) return notShown('another Trailhead profile');
  return Buffer.from(imageUrl.split(',')[1], 'base64');
}

/** Uploads the image, then shows it if the showcase still wants it. Else, its file is deleted. */
async function publish(userId, showcase, startedAt, image) {
  const path = showcasePath(showcase.folder, startedAt);
  let shown = false;
  try {
    const { url } = await within(BLOB_MS, (abortSignal) =>
      put(path, image, {
        access: 'public',
        contentType: 'image/webp',
        cacheControlMaxAge: 60,
        // Whatever goes wrong, no file stays longer than it can be shown
        ttlDays: SHOWN_DAYS,
        abortSignal,
      })
    );
    const current = await readShowcase(userId);
    shown = Boolean(current?.usable && !current.blocked) && (await setShowcaseImage(userId, showcase, startedAt, url));
    return shown;
  } finally {
    // Also when Blob did not answer in time: it may have stored it
    if (!shown) await within(BLOB_MS, (abortSignal) => del(path, { abortSignal }));
  }
}

/**
 * Puts the account's newest banner on the home page when the showcase is on, or takes the previous one off when this one
 * can't be shown. Also finishes a removal that failed earlier.
 * @param {{ userId: string|null, thUserId: string|undefined, options: Object }} banner - `options`: those of the banner
 *   API, or a `banners` row's `thb_options`
 */
export async function refreshShowcase({ userId, thUserId, options }) {
  if (!userId || !canShowcase()) return;
  const startedAt = new Date();
  const showcase = await readShowcase(userId);
  if (!showcase) return;
  if (!showcase.usable) {
    await stopShowcase(userId);
    return;
  }
  // A banner of someone else's profile changes nothing
  if (!showcase.blocked && showcase.thUserId !== thUserId) {
    console.log('[Account] Showcase unchanged: banner of another Trailhead profile');
    return;
  }

  const image = showcase.blocked ? null : await drawForShowcase(options, showcase);
  const changed = image
    ? await publish(userId, showcase, startedAt, image)
    : await setShowcaseImage(userId, showcase, startedAt, null);
  if (!changed) console.warn('[Account] Showcase unchanged: turned off or changed since this banner');
  if (changed) await deleteShowcaseFiles(showcase.folder, startedAt);
}
