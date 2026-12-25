import { createCanvas, loadImage } from '@napi-rs/canvas';
import { findLatestBanner } from '../../../utils/account/latestBannerImage';
import { requireAccountRequest } from '../../../utils/auth/apiClient';

const WEBP_QUALITY = 85;
const DOWNLOAD_MS = 8000;

async function toWebp(png, maxWidth) {
  const image = await loadImage(png);
  const width = Math.min(maxWidth, image.width);
  const height = Math.round((width * image.height) / image.width);
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 0, 0, width, height);
  return canvas.encode('webp', WEBP_QUALITY);
}

// GET: the image kept for the signed-in account (PNG), or with `?w=` a lighter WebP of that width, to show on the page.
// `?v=` only changes the address when the banner does
export default async function handler(req, res) {
  const { supabase, user } = await requireAccountRequest(req, res, ['GET']);
  if (!user) return;

  const { data: profile } = await supabase.from('profiles').select('th_user_id').eq('id', user.id).maybeSingle();
  const banner = await findLatestBanner(user.id, profile?.th_user_id);
  if (!banner) return res.status(404).json({ error: 'No banner kept' });

  let png;
  try {
    const image = await fetch(banner.url, { signal: AbortSignal.timeout(DOWNLOAD_MS) });
    if (!image.ok) throw new Error(`Blob answered ${image.status}`);
    png = Buffer.from(await image.arrayBuffer());
  } catch (error) {
    console.error('[Account] Latest banner download failed:', error.message);
    return res.status(502).json({ error: 'Your banner could not be loaded' });
  }
  const width = /^[1-9]\d{1,3}$/.test(req.query.w) ? Number(req.query.w) : null;
  const webp =
    width &&
    (await toWebp(png, width).catch((error) => {
      console.error('[Account] Latest banner conversion failed:', error.message);
      return null;
    }));
  res.setHeader('Content-Type', webp ? 'image/webp' : 'image/png');
  res.setHeader('Cache-Control', 'private, max-age=3600');
  return res.status(200).send(webp || png);
}
