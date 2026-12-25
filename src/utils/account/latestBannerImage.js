import { randomUUID } from 'crypto';
import { del, list, put } from '@vercel/blob';
import { SERVER_ENV } from '@/utils/envUtils';
import { supabase as serviceClient } from '@/utils/supabaseUtils';
import { within } from './within';

// account-banners/<account>-<environment>-<Trailhead user ID>-<random>.<tiny preview, base64url>.png
const FOLDER = 'account-banners';
const KEEP_DAYS = 90;
const accountPrefix = (userId) => `${FOLDER}/${userId}-`;
const environmentPrefix = (userId) => `${accountPrefix(userId)}${SERVER_ENV}-`;

const isConfigured = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);
const newestFirst = (a, b) => b.uploadedAt - a.uploadedAt;

const LOOKUP_MS = 2000;
const DELETION_MS = 8000;

async function readProfile(userId) {
  const { data, error } = await serviceClient.from('profiles').select('th_user_id').eq('id', userId).maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

/**
 * Keeps this banner as the account's latest one and deletes the previous: one image per account. A banner of someone
 * else's profile is not kept.
 * @param {{ userId: string|null, thUserId: string|undefined, imageUrl: string,
 *   makePreview: (png: Buffer) => Promise<Buffer> }} banner - `imageUrl`: PNG data URL. `makePreview`: passed in, because
 *   the account pages import this file too and can't bundle the canvas library
 */
export async function keepLatestBanner({ userId, thUserId, imageUrl, makePreview }) {
  if (!userId || !thUserId || !serviceClient || !isConfigured()) return;
  const profile = await readProfile(userId);
  // No username saved yet: they can save the one of this banner right after
  if (!profile || (profile.th_user_id && profile.th_user_id !== thUserId)) return;

  const png = Buffer.from(imageUrl.split(',')[1], 'base64');
  const preview = await makePreview(png).catch((error) => {
    console.error('[Account] Banner preview failed:', error.message);
    return null;
  });
  // Blob URLs are public: the random part keeps them from being guessed, and they never leave the server
  const name = [randomUUID(), preview?.toString('base64url'), 'png'].filter(Boolean).join('.');
  await within(DELETION_MS, (abortSignal) =>
    put(`${environmentPrefix(userId)}${thUserId}-${name}`, png, {
      access: 'public',
      contentType: 'image/png',
      cacheControlMaxAge: 60,
      ttlDays: KEEP_DAYS,
      abortSignal,
    })
  );
  await within(DELETION_MS, async (abortSignal) => {
    const { blobs } = await list({ prefix: environmentPrefix(userId), abortSignal });
    const urls = blobs
      .sort(newestFirst)
      .slice(1)
      .map(({ url }) => url);
    if (urls.length > 0) await del(urls, { abortSignal });
  });
  // Account deleted in the meantime: its deletion may have missed this image
  if (!(await readProfile(userId))) await deleteLatestBanners(userId);
}

/** The image kept for this account and Trailhead profile, null when there is none or it can't be read. */
export async function findLatestBanner(userId, thUserId) {
  if (!thUserId || !isConfigured()) return null;
  try {
    const { blobs } = await within(LOOKUP_MS, (abortSignal) =>
      list({ prefix: `${environmentPrefix(userId)}${thUserId}-`, abortSignal })
    );
    return blobs.sort(newestFirst)[0] ?? null;
  } catch (error) {
    console.error('[Account] Latest banner lookup failed:', error.message);
    return null;
  }
}

/** The tiny preview in the name of a kept image, as a data URL. Undefined for the images kept without one. */
export function previewOf({ pathname }) {
  const [, preview, extension] = pathname.split('.');
  return extension && `data:image/webp;base64,${Buffer.from(preview, 'base64url').toString('base64')}`;
}

/** Deletes every image kept for this account, in all environments (they share the accounts). */
export async function deleteLatestBanners(userId) {
  if (!isConfigured()) return;
  await within(DELETION_MS, async (abortSignal) => {
    const { blobs } = await list({ prefix: accountPrefix(userId), abortSignal });
    const urls = blobs.map(({ url }) => url);
    if (urls.length > 0) await del(urls, { abortSignal });
  });
}
