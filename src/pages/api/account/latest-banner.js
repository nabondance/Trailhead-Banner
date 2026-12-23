import { findLatestBanner } from '../../../utils/account/latestBannerImage';
import { getApiUser } from '../../../utils/auth/apiClient';
import { enforceRateLimit } from '../../../utils/rateLimit';

// GET: the image kept for the signed-in account (PNG). `?v=` only changes the address when the banner does
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!(await enforceRateLimit(req, res, 'account'))) return;

  res.setHeader('Cache-Control', 'private, no-store');
  const { supabase, user } = await getApiUser(req, res);
  if (!user) return res.status(401).json({ error: 'Your session has ended. Sign in again.' });

  const { data: profile } = await supabase.from('profiles').select('th_user_id').eq('id', user.id).maybeSingle();
  const banner = await findLatestBanner(user.id, profile?.th_user_id);
  if (!banner) return res.status(404).json({ error: 'No banner kept' });

  const image = await fetch(banner.url).catch(() => null);
  if (!image?.ok) {
    console.error('[Account] Latest banner download failed:', image?.status);
    return res.status(502).json({ error: 'Your banner could not be loaded' });
  }
  res.setHeader('Content-Type', 'image/png');
  res.setHeader('Cache-Control', 'private, max-age=3600');
  return res.status(200).send(Buffer.from(await image.arrayBuffer()));
}
