import { createCanvas, loadImage } from '@napi-rs/canvas';
import { findLatestBanner } from '../../../utils/account/latestBannerImage';
import { requireApiUser } from '../../../utils/auth/apiClient';
import { enforceRateLimit } from '../../../utils/rateLimit';

const WEBP_QUALITY = 85;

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
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!(await enforceRateLimit(req, res, 'account'))) return;

  res.setHeader('Cache-Control', 'private, no-store');
  const { supabase, user } = await requireApiUser(req, res);
  if (!user) return;

  const { data: profile } = await supabase.from('profiles').select('th_user_id').eq('id', user.id).maybeSingle();
  const banner = await findLatestBanner(user.id, profile?.th_user_id);
  if (!banner) return res.status(404).json({ error: 'No banner kept' });

  const image = await fetch(banner.url).catch(() => null);
  if (!image?.ok) {
    console.error('[Account] Latest banner download failed:', image?.status);
    return res.status(502).json({ error: 'Your banner could not be loaded' });
  }
  const png = Buffer.from(await image.arrayBuffer());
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
