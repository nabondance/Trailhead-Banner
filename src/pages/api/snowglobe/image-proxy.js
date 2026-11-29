import { downloadImage } from '../../../utils/blobUtils';
import { enforceRateLimit } from '../../../utils/rateLimit';
import { getImageInfo } from '../../../utils/imageSafety';

/* Same-origin access to cached achievement artwork, so WebGL textures never
   taint the canvas (a tainted canvas breaks toDataURL/toBlob and
   captureStream).

   Read-only on purpose: it serves files the data API already put in the Blob
   cache from URLs it got from Trailhead itself, and never downloads or writes
   anything. Taking an image URL from the request would let anyone store
   their own image under a real certification's cache name, and every banner
   would then show it. */

const ALLOWED_FOLDERS = new Set(['certifications', 'stamps']);
// cache names built by getCertificationFileName / getStampFileName
const FILE_PATTERN = /^[A-Za-z0-9._-]{1,200}\.png$/;

// raster formats the cache can hold; anything else (SVG can carry scripts)
// is never served from our origin
const CONTENT_TYPES = {
  png: 'image/png',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  avif: 'image/avif',
};

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { folder, file } = req.query;
  if (!ALLOWED_FOLDERS.has(folder) || typeof file !== 'string' || !FILE_PATTERN.test(file) || file.includes('..')) {
    return res.status(400).json({ error: 'Invalid image' });
  }

  if (!(await enforceRateLimit(req, res, 'snowglobeImage'))) return;

  let body;
  try {
    body = Buffer.from(await downloadImage(file, folder));
  } catch {
    return res.status(404).json({ error: 'Image not found' });
  }
  const contentType = CONTENT_TYPES[getImageInfo(body)?.format];
  if (!contentType) {
    return res.status(404).json({ error: 'Image not found' });
  }
  res.setHeader('Content-Type', contentType);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=604800');
  return res.status(200).send(body);
}
