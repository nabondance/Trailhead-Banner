import { randomUUID } from 'crypto';
import { del, list, put } from '@vercel/blob';
import { SERVER_ENV } from '@/utils/envUtils';
import { supabase as serviceClient } from '@/utils/supabaseUtils';

// account-banners/<account>-<environment>-<Trailhead user ID>-<random>.png
const FOLDER = 'account-banners';
const KEEP_DAYS = 90;
const accountPrefix = (userId) => `${FOLDER}/${userId}-`;
const environmentPrefix = (userId) => `${accountPrefix(userId)}${SERVER_ENV}-`;

const isConfigured = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);
const newestFirst = (a, b) => b.uploadedAt - a.uploadedAt;

/**
 * Keeps this banner as the account's latest one and deletes the previous: one image per account. A banner of someone
 * else's profile is not kept.
 * @param {{ userId: string|null, thUserId: string|undefined, imageUrl: string }} banner - `imageUrl`: PNG data URL
 */
export async function keepLatestBanner({ userId, thUserId, imageUrl }) {
  if (!userId || !thUserId || !serviceClient || !isConfigured()) return;
  const { data: profile, error } = await serviceClient
    .from('profiles')
    .select('th_user_id')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  // No username saved yet: they can save the one of this banner right after
  if (!profile || (profile.th_user_id && profile.th_user_id !== thUserId)) return;

  // Blob URLs are public: the random part keeps them from being guessed, and they never leave the server
  await put(
    `${environmentPrefix(userId)}${thUserId}-${randomUUID()}.png`,
    Buffer.from(imageUrl.split(',')[1], 'base64'),
    { access: 'public', contentType: 'image/png', cacheControlMaxAge: 60, ttlDays: KEEP_DAYS }
  );
  const { blobs } = await list({ prefix: environmentPrefix(userId) });
  const previous = blobs.sort(newestFirst).slice(1);
  if (previous.length > 0) await del(previous.map(({ url }) => url));
}

/** The image kept for this account and Trailhead profile, null when there is none or it can't be read. */
export async function findLatestBanner(userId, thUserId) {
  if (!thUserId || !isConfigured()) return null;
  try {
    const { blobs } = await list({ prefix: `${environmentPrefix(userId)}${thUserId}-` });
    return blobs.sort(newestFirst)[0] ?? null;
  } catch (error) {
    console.error('[Account] Latest banner lookup failed:', error.message);
    return null;
  }
}

/** Deletes every image kept for this account, in all environments (they share the accounts). */
export async function deleteLatestBanners(userId) {
  if (!isConfigured()) return;
  const { blobs } = await list({ prefix: accountPrefix(userId) });
  if (blobs.length > 0) await del(blobs.map(({ url }) => url));
}
