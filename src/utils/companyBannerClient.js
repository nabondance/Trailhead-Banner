import { strToU8, zipSync } from 'fflate';
import { FETCH_CHUNK_SIZE } from './companyLimits';
import { downloadBlob } from './downloadUtils';

// Excel only reads a CSV as UTF-8 (accents, non-Latin names) when it starts with a byte order mark
const UTF8_BOM = '\uFEFF';
// Users deferred by the server (rate limit, time budget, timeout, error) or in
// a failed chunk request are re-queued, up to this many attempts each
const MAX_FETCH_ATTEMPTS = 3;
const RETRY_PAUSE_MS = 2000;
// This many failed requests in a row: the fetch route is down or the visitor offline
const MAX_CONSECUTIVE_FAILURES = 3;
// The logo slot is small; raster uploads are downscaled before sending
const MAX_LOGO_UPLOAD_PX = 600;
// What the server accepts: MAX_LOGO_BYTES in src/banner/components/companyLogo.js
export const MAX_LOGO_UPLOAD_BYTES = 2 * 1024 * 1024;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** An error whose message is written for the user and can be shown as-is. */
export class UserFacingError extends Error {}

/** Reads a logo file as a data URL, a raster one scaled down to MAX_LOGO_UPLOAD_PX (PNG keeps transparency). */
export async function readLogo(file) {
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
  if (dataUrl.startsWith('data:image/svg')) return dataUrl;
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => {
      const scale = Math.min(1, MAX_LOGO_UPLOAD_PX / Math.max(image.naturalWidth, image.naturalHeight));
      if (scale === 1) return resolve(dataUrl);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(image.naturalWidth * scale);
      canvas.height = Math.round(image.naturalHeight * scale);
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/png'));
    };
    image.onerror = () => resolve(dataUrl);
    image.src = dataUrl;
  });
}

/**
 * Fetch Trailhead data for usernames chunk by chunk via /api/banner/company-fetch.
 * Sequential chunks keep the request rate under Trailhead's per-IP limit and
 * let the UI show real progress. The server keeps each chunk's data and returns
 * a token; only the tokens are sent to the render endpoint.
 *
 * Users the server deferred (rate limit, its time budget, a timeout or an error) and chunks whose
 * request failed outright (e.g. a gateway timeout) are re-queued, up to
 * MAX_FETCH_ATTEMPTS each. After MAX_CONSECUTIVE_FAILURES failed requests in a
 * row, the users left are given up at once. onProgress receives (usernames
 * done, isRetrying).
 *
 * @param {AbortSignal} [signal] - Aborting it stops the loop, which then throws
 * @returns {Promise<{tokens: string[], failed: Array, resolvedCount: number}>}
 *   failed only lists users the client gave up on (exhausted retries, requests failing in a row)
 */
export async function fetchUsersInChunks(usernames, onProgress, fetchOptions = {}, signal) {
  const tokens = [];
  const failed = [];
  const attempts = new Map();
  let queue = [...usernames];
  let done = 0;
  let resolvedCount = 0;
  let consecutiveFailures = 0;

  while (queue.length > 0) {
    signal?.throwIfAborted();
    const chunk = queue.slice(0, FETCH_CHUNK_SIZE);
    queue = queue.slice(FETCH_CHUNK_SIZE);
    const isRetrying = chunk.some((u) => attempts.has(u));
    chunk.forEach((u) => attempts.set(u, (attempts.get(u) || 0) + 1));

    let retry;
    let retryStatus;
    let rateLimitMessage = null;
    try {
      const response = await fetch('/api/banner/company-fetch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usernames: chunk, options: fetchOptions }),
        signal,
      });
      // A platform error (504/413) returns HTML, so .json() throws here too
      const data = await response.json();
      if (response.status === 429 && data.rateLimited) rateLimitMessage = data.message;
      if (!response.ok) throw new Error(data.error || 'Fetch failed');
      consecutiveFailures = 0;
      if (data.token) tokens.push(data.token);
      resolvedCount += data.resolvedCount || 0;
      retry = Array.isArray(data.deferred) ? data.deferred : [];
      retryStatus = 'rate_limited';
    } catch (error) {
      if (signal?.aborted) throw error;
      retry = chunk;
      retryStatus = 'error';
      consecutiveFailures++;
    }

    // Our own per-IP limit: retrying would only extend the wait, so stop here
    if (rateLimitMessage) throw new UserFacingError(rateLimitMessage);

    if (consecutiveFailures >= MAX_CONSECUTIVE_FAILURES) {
      failed.push(...[...chunk, ...queue].map((username) => ({ username, status: 'error' })));
      onProgress(usernames.length, isRetrying);
      break;
    }

    const exhausted = retry.filter((u) => attempts.get(u) >= MAX_FETCH_ATTEMPTS);
    failed.push(...exhausted.map((username) => ({ username, status: retryStatus })));
    queue.push(...retry.filter((u) => attempts.get(u) < MAX_FETCH_ATTEMPTS));
    done += chunk.length - retry.length + exhausted.length;
    onProgress(done, isRetrying);

    // Give Trailhead's rate limit a moment before hammering it again
    if (retry.length > exhausted.length) await sleep(RETRY_PAUSE_MS);
  }

  return { tokens, failed, resolvedCount };
}

/** All team CSVs in one zip: browsers often block or prompt for several downloads from one click. */
export function downloadTeamCsv({ csvData, productCsvData, maintenanceCsvData, teamHash }) {
  const files = [
    [`company-banner-${teamHash}.csv`, csvData],
    [`company-products-${teamHash}.csv`, productCsvData],
    [`company-maintenance-${teamHash}.csv`, maintenanceCsvData],
  ].filter(([, content]) => content);
  // level 0: store without compressing, a few KB of CSV aren't worth the CPU
  const zipped = zipSync(Object.fromEntries(files.map(([name, content]) => [name, strToU8(UTF8_BOM + content)])), {
    level: 0,
  });
  downloadBlob(new Blob([zipped], { type: 'application/zip' }), `company-csv-${teamHash}.zip`);
}
