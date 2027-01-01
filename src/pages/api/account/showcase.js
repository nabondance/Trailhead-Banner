import { getLastOwnBanner } from '../../../utils/account/accountData';
import { canShowcase, readShowcase, startShowcase, stopShowcase, toggleState } from '../../../utils/account/showcase';
import { refreshShowcase } from '../../../utils/account/showcaseImage';
import { requireAccountRequest } from '../../../utils/auth/apiClient';
import { enforceRateLimit } from '../../../utils/rateLimit';

export const config = { api: { bodyParser: { sizeLimit: '16kb' } } };

async function showLastBanner(userId, thUserId) {
  try {
    const banner = await getLastOwnBanner(userId, thUserId);
    if (banner) await refreshShowcase({ userId, thUserId, options: banner.thb_options });
  } catch (error) {
    // Still on: the next banner comes in its place
    console.error('[Account] Showcase image failed:', error.message);
  }
}

// GET: whether the showcase is on. POST { enabled }: show the last banner of the verified profile on the home page, or stop
export default async function handler(req, res) {
  const { supabase, user } = await requireAccountRequest(req, res, ['GET', 'POST']);
  if (!user) return;
  const { enabled } = req.body ?? {};
  if (req.method === 'POST' && typeof enabled !== 'boolean') {
    return res.status(400).json({ error: 'Say if it is on or off' });
  }
  if (enabled && !canShowcase()) return res.status(503).json({ error: 'The showcase is not available' });
  // Turning it on draws a banner
  if (enabled && !(await enforceRateLimit(req, res, 'standard'))) return;

  try {
    if (req.method === 'POST' && enabled) {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('th_user_id, th_verified_at')
        .eq('id', user.id)
        .single();
      if (error) throw new Error(error.message);
      if (!profile.th_verified_at) return res.status(403).json({ error: 'Verify your Trailhead profile first.' });
      await startShowcase(user.id, profile.th_user_id);
      await showLastBanner(user.id, profile.th_user_id);
    } else if (req.method === 'POST') {
      await stopShowcase(user.id);
    }
    return res.status(200).json(toggleState(await readShowcase(user.id)));
  } catch (error) {
    console.error('[Account] Showcase change failed:', error.message);
    return res.status(500).json({ error: 'Could not save your choice. Please try again.' });
  }
}
