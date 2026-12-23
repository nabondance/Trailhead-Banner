import { createTimingTracker, handleBannerError } from '../../../banner/api/shared';
import { drawStandardBanner } from '../../../banner/api/standardBanner';
import { getLastOwnBanner } from '../../../utils/account/accountData';
import { getApiUser } from '../../../utils/auth/apiClient';
import { readSetup, setupToRequest } from '../../../utils/bannerSetup';
import { enforceRateLimit } from '../../../utils/rateLimit';

// GET: the last banner of the claimed profile, drawn again with today's Trailhead data. Banner images are not stored,
// only their options. Not a generation: nothing is logged in `banners`
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!(await enforceRateLimit(req, res, 'preview'))) return;

  res.setHeader('Cache-Control', 'private, no-store');
  const { supabase, user } = await getApiUser(req, res);
  if (!user) return res.status(401).json({ error: 'Your session has ended. Sign in again.' });

  const { data: profile } = await supabase
    .from('profiles')
    .select('trailhead_username, th_user_id')
    .eq('id', user.id)
    .maybeSingle();
  const banner = profile && (await getLastOwnBanner(user.id, profile.th_user_id));
  if (!banner) return res.status(404).json({ error: 'No banner yet' });

  try {
    const request = setupToRequest(readSetup(banner.thb_options), profile.trailhead_username);
    const { invalid, imageUrl } = await drawStandardBanner(request, { timings: createTimingTracker() });
    if (invalid) return res.status(422).json({ error: invalid });
    return res.status(200).json({ imageUrl });
  } catch (error) {
    return handleBannerError(error, res, 'latest banner', { username: profile.trailhead_username });
  }
}
