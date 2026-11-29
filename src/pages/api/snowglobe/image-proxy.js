import { downloadImage } from '../../../utils/blobUtils';
import { enforceRateLimit } from '../../../utils/rateLimit';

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

function detectContentType(buffer) {
  if (buffer.length >= 8 && buffer[0] === 0x89 && buffer[1] === 0x50) return 'image/png';
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8) return 'image/jpeg';
  if (buffer.length >= 12 && buffer.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  if (buffer.length >= 6 && buffer.toString('ascii', 0, 3) === 'GIF') return 'image/gif';
  return 'image/png';
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { folder, file } = req.query;
  if (!ALLOWED_FOLDERS.has(folder) || typeof file !== 'string' || !FILE_PATTERN.test(file) || file.includes('..')) {
    return res.status(400).json({ error: 'Invalid image' });
  }

  if (!(await enforceRateLimit(req, res, 'snowglobeImage'))) return;

  try {
    const body = Buffer.from(await downloadImage(file, folder));
    res.setHeader('Content-Type', detectContentType(body));
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=604800');
    return res.status(200).send(body);
  } catch {
    return res.status(404).json({ error: 'Image not found' });
  }
}
