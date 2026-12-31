import { randomUUID } from 'crypto';
import { del, list } from '@vercel/blob';
import { supabase as serviceClient } from '@/utils/supabaseUtils';
import { within } from './within';

export const BLOB_MS = 8000;
/** A banner older than this is not shown anymore: its owner left, or the profile may be private by now. */
export const SHOWN_DAYS = 90;
// The table does not exist in this database, as PostgREST then Postgres say it
const NO_TABLE = ['PGRST205', '42P01'];

export const canShowcase = () => Boolean(serviceClient && process.env.BLOB_READ_WRITE_TOKEN);

const rows = () => serviceClient.from('showcased_banners');
const folderPath = (folder) => `showcase/${folder}/`;

/** The public file of a drawing. It says when it started, so a later change of the showcase knows it is older. */
export const showcasePath = (folder, startedAt) => `${folderPath(folder)}${startedAt.getTime()}-${randomUUID()}.webp`;

/** Deletes the files of the drawings started before this date, those left by an earlier failure included. */
export async function deleteShowcaseFiles(folder, before) {
  await within(BLOB_MS, async (abortSignal) => {
    const { blobs } = await list({ prefix: folderPath(folder), abortSignal });
    const startOf = ({ pathname }) => parseInt(pathname.split('/').at(-1), 10);
    const urls = blobs.filter((blob) => startOf(blob) < before.getTime()).map(({ url }) => url);
    if (urls.length > 0) await del(urls, { abortSignal });
  });
}

/**
 * The account's row, null when there is none. `usable`: turned on, for the profile the account still owns. `blocked`: the
 * site owner keeps this Trailhead profile off the home page.
 */
export async function readShowcase(userId) {
  const { data, error } = await rows()
    .select(
      'enabled, folder, th_user_id, image_url, image_updated_at, profiles!inner(trailhead_username, th_user_id, th_verified_at)'
    )
    .eq('user_id', userId)
    .maybeSingle();
  if (error && !NO_TABLE.includes(error.code)) throw new Error(error.message);
  if (!data) return null;
  const { data: block, error: blockError } = await serviceClient
    .from('showcase_blocked')
    .select('th_user_id')
    .eq('th_user_id', data.th_user_id)
    .maybeSingle();
  if (blockError) throw new Error(blockError.message);
  const { profiles: profile } = data;
  return {
    folder: data.folder,
    thUserId: data.th_user_id,
    username: profile.trailhead_username,
    imageUrl: data.image_url,
    updatedAt: data.image_updated_at,
    usable: Boolean(data.enabled && profile.th_verified_at && profile.th_user_id === data.th_user_id),
    blocked: Boolean(block),
  };
}

/** What the toggle shows. `empty`: on, with nothing to show yet. Not said to a blocked member: no banner would help. */
export function toggleState(showcase) {
  const enabled = Boolean(showcase?.usable);
  const shownSince = Date.now() - SHOWN_DAYS * 24 * 60 * 60 * 1000;
  const shown = enabled && showcase.imageUrl && Date.parse(showcase.updatedAt) > shownSince;
  return { enabled, empty: enabled && !showcase.blocked && !shown };
}

/** Turns the showcase on for this verified profile, without an image yet (see refreshShowcase). */
export async function startShowcase(userId, thUserId) {
  const { error } = await rows().upsert({
    user_id: userId,
    th_user_id: thUserId,
    enabled: true,
    image_url: null,
    image_updated_at: new Date().toISOString(),
  });
  if (error) throw new Error(error.message);
}

/**
 * Turns the showcase off, then deletes its files and its row. When that fails, the row stays, turned off, for another try
 * on the next occasion: a banner, the toggle, the page of the toggle.
 * @returns {Promise<boolean>} whether everything is deleted. Throws when it could not even be turned off
 */
export async function stopShowcase(userId) {
  if (!serviceClient) return true;
  const stoppedAt = new Date();
  const { data, error } = await rows()
    // The date keeps out a drawing started before, even if the showcase is turned on again
    .update({ enabled: false, image_updated_at: stoppedAt.toISOString() })
    .eq('user_id', userId)
    .select('folder')
    .maybeSingle();
  if (error && !NO_TABLE.includes(error.code)) throw new Error(error.message);
  if (!data) return true;
  try {
    await deleteShowcaseFiles(data.folder, stoppedAt);
    const { error: rowError } = await rows().delete().eq('user_id', userId).eq('enabled', false);
    if (rowError) throw new Error(rowError.message);
    return true;
  } catch (failure) {
    console.error('[Account] Showcase not deleted yet:', failure.message);
    return false;
  }
}

/**
 * Makes `url` the image shown, or none (null), unless the showcase was turned off or changed by something newer.
 * @returns {Promise<boolean>} whether it is done
 */
export async function setShowcaseImage(userId, { folder, thUserId }, startedAt, url) {
  const date = startedAt.toISOString();
  const { data, error } = await rows()
    .update({ image_url: url, image_updated_at: date })
    .eq('user_id', userId)
    .eq('folder', folder)
    .eq('th_user_id', thUserId)
    .eq('enabled', true)
    // Never null: startShowcase sets it. No .or() here: PostgREST before 14.4 refuses it in an update
    .lt('image_updated_at', date)
    .select('user_id');
  if (error) throw new Error(error.message);
  return data.length > 0;
}
