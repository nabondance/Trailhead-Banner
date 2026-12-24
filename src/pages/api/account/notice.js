import { hasNews, readNews } from '../../../utils/account/bannerNews';
import { updatePreferences } from '../../../utils/account/preferences';
import { requireApiUser } from '../../../utils/auth/apiClient';
import { enforceRateLimit } from '../../../utils/rateLimit';

export const config = { api: { bodyParser: { sizeLimit: '16kb' } } };

const isDate = (value) => typeof value === 'string' && value.length <= 40 && !Number.isNaN(Date.parse(value));

// POST { banner, seen }: hide the "out of date" notice of the last banner (its date) until there is more than `seen`
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  // JSON only: a cross-origin JSON POST needs a CORS preflight, which a plain HTML form cannot send
  if (!req.headers['content-type']?.startsWith('application/json')) {
    return res.status(415).json({ error: 'Send JSON' });
  }
  const { banner, seen: rawSeen } = req.body ?? {};
  const seen = readNews(rawSeen);
  if (!isDate(banner) || !hasNews(seen)) return res.status(400).json({ error: 'No notice to dismiss' });
  if (!(await enforceRateLimit(req, res, 'account'))) return;

  res.setHeader('Cache-Control', 'private, no-store');
  const { supabase, user } = await requireApiUser(req, res);
  if (!user) return;

  const problem = await updatePreferences(supabase, user.id, { dismissedNotice: { banner, seen } });
  if (problem) {
    console.error('[Account] Notice write failed:', problem);
    return res.status(500).json({ error: 'Could not dismiss this notice. Please try again.' });
  }
  return res.status(200).json({ dismissed: true });
}
