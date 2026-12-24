import { randomUUID } from 'crypto';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { del, list, put } from '@vercel/blob';
import { BANNER_SIZES } from '@/banner/bannerSizes';
import { decodeImageDataUrl, validateImageBuffer } from '@/utils/imageSafety';
import { supabase as serviceClient } from '@/utils/supabaseUtils';
import { hasStarPerks } from './githubStar';
import { BASE_LIMIT, keptBackgroundLimit, STARRED_LIMIT } from './keptBackgroundLimit';
import { within } from './within';

// account-backgrounds/<account>-<random>.jpg, one file per `account_backgrounds` row. Blob URLs are public: the random
// part keeps them from being guessed, and they never leave the server
const accountPrefix = (userId) => `account-backgrounds/${userId}-`;
const BLOB_MS = 8000;
const { width: WIDTH, height: HEIGHT } = BANNER_SIZES.standard;
const FORMATS = ['jpeg', 'png', 'webp'];
const MAX_BYTES = 1.5 * 1024 * 1024;
const QUALITY = 95;
const SLOTS = Array.from({ length: STARRED_LIMIT }, (_, i) => i + 1);
const SLOT_TAKEN = '23505'; // unique violation
// Longer than any upload takes
const UPLOAD_MS = 10 * 60 * 1000;

const isBlobConfigured = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);
export const canKeepBackgrounds = () => Boolean(serviceClient && isBlobConfigured());

// Service role, since users can't write these rows or read `url`: always filter on the session's user ID
const rowsOf = (userId, columns) => serviceClient.from('account_backgrounds').select(columns).eq('user_id', userId);
const version = (updatedAt) => Date.parse(updatedAt);

/**
 * The image to keep, from what the browser sent: a picture of exactly the banner's size, drawn again so that nothing
 * else the file holds is stored. Throws an error with a readable message.
 * @param {unknown} dataUrl
 * @returns {Promise<Buffer>} JPEG
 */
export async function readUploadedBackground(dataUrl) {
  const buffer = decodeImageDataUrl(dataUrl, MAX_BYTES);
  const { valid, info } = validateImageBuffer(buffer);
  if (!valid || !FORMATS.includes(info.format)) throw new Error('Unsupported image format');
  if (info.width !== WIDTH || info.height !== HEIGHT) throw new Error(`The image must be ${WIDTH} x ${HEIGHT} pixels`);
  const image = await loadImage(buffer).catch(() => null);
  if (!image) throw new Error('This image could not be read');
  const canvas = createCanvas(WIDTH, HEIGHT);
  canvas.getContext('2d').drawImage(image, 0, 0, WIDTH, HEIGHT);
  return canvas.encode('jpeg', QUALITY);
}

async function removeFile(urlOrPath) {
  try {
    await within(BLOB_MS, (abortSignal) => del(urlOrPath, { abortSignal }));
  } catch (error) {
    console.error('[Account] Background file not deleted:', error.message);
  }
}

async function storeFile(userId, image) {
  const path = `${accountPrefix(userId)}${randomUUID()}.jpg`;
  try {
    const { url } = await within(BLOB_MS, (abortSignal) =>
      put(path, image, { access: 'public', contentType: 'image/jpeg', cacheControlMaxAge: 60, abortSignal })
    );
    return url;
  } catch (error) {
    // Blob may have stored it without answering in time
    await removeFile(path);
    throw error;
  }
}

async function findRow(userId, id) {
  const { data, error } = await rowsOf(userId, 'url, updated_at').eq('id', id).maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

/** The lowest free slot, null when the account keeps as many images as it can. The star only matters past the first ones. */
async function findFreeSlot(user) {
  const { data, error } = await rowsOf(user.id, 'slot');
  if (error) throw new Error(error.message);
  if (data.length >= BASE_LIMIT && data.length >= keptBackgroundLimit(await hasStarPerks(user))) return null;
  return SLOTS.find((slot) => !data.some((row) => row.slot === slot)) ?? null;
}

/**
 * Keeps one more image (JPEG buffer).
 * @returns {Promise<{ id: string, version: number }|null>} null when the account is at its limit
 */
export async function addKeptBackground(user, image) {
  let slot = await findFreeSlot(user);
  if (!slot) return null;
  const url = await storeFile(user.id, image);
  const id = randomUUID();
  const updated_at = new Date().toISOString();
  try {
    for (let tries = 0; slot && tries < SLOTS.length; tries++) {
      const { error } = await serviceClient
        .from('account_backgrounds')
        .insert({ id, user_id: user.id, slot, url, updated_at });
      if (!error) return { id, version: version(updated_at) };
      if (error.code !== SLOT_TAKEN) throw new Error(error.message);
      // Another upload of this account took the slot: the limit may be reached now
      slot = await findFreeSlot(user);
    }
    await removeFile(url);
    return null;
  } catch (error) {
    // The row may be saved even though the answer got lost. It goes first: a row must not lead to a missing file
    const { error: stillThere } = await serviceClient.from('account_backgrounds').delete().eq('id', id);
    if (!stillThere) await removeFile(url);
    throw error;
  }
}

/**
 * Puts another image (JPEG buffer) in place of a kept one, under the same id.
 * @returns {Promise<{ id: string, version: number }|null>} null when that image is gone, or was replaced meanwhile
 */
export async function replaceKeptBackground(userId, id, image) {
  const before = await findRow(userId, id);
  if (!before) return null;
  const url = await storeFile(userId, image);
  const updated_at = new Date().toISOString();
  const { data, error } = await serviceClient
    .from('account_backgrounds')
    .update({ url, updated_at })
    .eq('id', id)
    .eq('user_id', userId)
    // Only the row as it was read: deleted or replaced since, it can't take this file
    .eq('url', before.url)
    .select('id')
    .maybeSingle();
  // On an error the row may be saved even though the answer got lost: only a second look tells which file to delete.
  // When that fails too, both stay until deleteLostFiles()
  const saved = error ? (await findRow(userId, id))?.url === url : Boolean(data);
  await removeFile(saved ? before.url : url);
  if (saved) return { id, version: version(updated_at) };
  if (error) throw new Error(error.message);
  return null;
}

/** Deletes a kept image. Nothing happens when it is already gone. */
export async function deleteKeptBackground(userId, id) {
  for (let tries = 0; tries < 3; tries++) {
    const row = await findRow(userId, id);
    if (!row) return;
    // The file first: when the row fails, the image is still listed and can be deleted again
    await within(BLOB_MS, (abortSignal) => del(row.url, { abortSignal }));
    const { data, error } = await serviceClient
      .from('account_backgrounds')
      .delete()
      .eq('id', id)
      .eq('user_id', userId)
      .eq('url', row.url)
      .select('id');
    if (error) throw new Error(error.message);
    if (data.length > 0) return;
    // Replaced in the meantime: its new file has to go too
  }
  throw new Error('The image keeps changing');
}

/** A kept image, null when there is none. */
export async function loadKeptBackgroundFile(userId, id) {
  const row = await findRow(userId, id);
  if (!row) return null;
  const response = await fetch(row.url, { cache: 'no-store', signal: AbortSignal.timeout(BLOB_MS) });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Blob answered ${response.status}`);
  return { version: version(row.updated_at), image: Buffer.from(await response.arrayBuffer()) };
}

/**
 * Deletes the account's files that no row leads to: what is left when a deletion failed or the function stopped halfway.
 * Never rejects.
 */
export async function deleteLostFiles(userId) {
  try {
    const { blobs } = await within(BLOB_MS, (abortSignal) => list({ prefix: accountPrefix(userId), abortSignal }));
    const { data, error } = await rowsOf(userId, 'url');
    if (error) throw new Error(error.message);
    const lost = blobs
      .filter(({ url, uploadedAt }) => Date.now() - uploadedAt > UPLOAD_MS && !data.some((row) => row.url === url))
      .map(({ url }) => url);
    if (lost.length > 0) await within(BLOB_MS, (abortSignal) => del(lost, { abortSignal }));
  } catch (error) {
    console.error('[Account] Lost background files not deleted:', error.message);
  }
}

/** Deletes every image kept for this account, before and after the account itself. */
export async function deleteKeptBackgrounds(userId) {
  if (!canKeepBackgrounds()) return;
  await within(BLOB_MS, async (abortSignal) => {
    const { blobs } = await list({ prefix: accountPrefix(userId), abortSignal });
    const urls = blobs.map(({ url }) => url);
    if (urls.length > 0) await del(urls, { abortSignal });
  });
  // So nothing leads to a missing file if the account ends up not being deleted
  const { error } = await serviceClient.from('account_backgrounds').delete().eq('user_id', userId);
  if (error) throw new Error(error.message);
}
