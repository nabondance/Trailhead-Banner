import { randomUUID } from 'crypto';
import { del } from '@vercel/blob';
import { supabase as serviceClient } from '@/utils/supabaseUtils';
import { within } from './within';

export const BLOB_MS = 8000;
// The table does not exist in this database, as PostgREST then Postgres say it
const NO_TABLE = ['PGRST205', '42P01'];

const isBlobConfigured = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);
export const canShowcase = () => Boolean(serviceClient && isBlobConfigured());

export const showcaseRows = () => serviceClient.from('showcased_banners');
/** The public file. Its name is a random id of the row, so it says nothing about the account. */
export const showcasePath = (imageId) => `showcase/${imageId}.webp`;

export async function deleteShowcaseFile(imageId) {
  if (!isBlobConfigured()) return;
  await within(BLOB_MS, (abortSignal) => del(showcasePath(imageId), { abortSignal }));
}

/**
 * Takes the account's image off the home page and deletes it. The next one gets another id, so a drawing or a deletion
 * still going on with this one can't touch it.
 */
export async function removeShowcaseImage(userId, imageId) {
  // The file first: when that fails, the row still leads to it
  await deleteShowcaseFile(imageId);
  const { error } = await showcaseRows()
    .update({ image_id: randomUUID(), image_url: null, image_updated_at: null })
    .eq('user_id', userId)
    .eq('image_id', imageId);
  if (error) throw new Error(error.message);
}

/** Turns the showcase off and deletes the public image. The row stays, for its `hidden` flag. */
export async function stopShowcase(userId) {
  if (!serviceClient) return;
  const { data, error } = await showcaseRows()
    .update({ enabled: false })
    .eq('user_id', userId)
    .select('image_id')
    .maybeSingle();
  if (error && !NO_TABLE.includes(error.code)) throw new Error(error.message);
  if (data) await removeShowcaseImage(userId, data.image_id);
}

/** Turns the showcase on for this verified profile, without an image yet (see refreshShowcase). */
export async function startShowcase(userId, thUserId) {
  await stopShowcase(userId);
  // Only these columns change on an existing row: `hidden` is the site owner's
  const { error } = await showcaseRows().upsert({ user_id: userId, th_user_id: thUserId, enabled: true });
  if (error) throw new Error(error.message);
}

/**
 * The showcase of an account that has it on and still owns the verified profile, else null.
 * @returns {Promise<{ imageId: string, updatedAt: string|null, thUserId: string, username: string }|null>}
 */
export async function readShowcase(userId) {
  const { data, error } = await showcaseRows()
    .select('image_id, image_updated_at, th_user_id, profiles!inner(trailhead_username, th_user_id, th_verified_at)')
    .eq('user_id', userId)
    .eq('enabled', true)
    .maybeSingle();
  if (error && !NO_TABLE.includes(error.code)) throw new Error(error.message);
  if (!data?.profiles.th_verified_at || data.profiles.th_user_id !== data.th_user_id) return null;
  return {
    imageId: data.image_id,
    updatedAt: data.image_updated_at,
    thUserId: data.th_user_id,
    username: data.profiles.trailhead_username,
  };
}
