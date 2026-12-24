import { withKeptImage } from './keptBackgroundImage';

/** Generates a banner (counted as one). Throws an error with a readable message. */
export default async function requestBanner(options) {
  const response = await fetch('/api/banner/standard', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(await withKeptImage(options)),
  });
  // A platform error (timeout, body too large) is not JSON
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.imageUrl) {
    // `message` holds the readable sentence when the API sends both (see handleBannerError)
    throw new Error(
      data.message ||
        data.error ||
        `The server could not generate the banner (HTTP ${response.status}). Please try again.`
    );
  }
  return data;
}
