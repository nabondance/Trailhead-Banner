import { hasNews, readNews } from '../../../utils/account/bannerNews';
import { updatePreferences } from '../../../utils/account/preferences';
import { requireAccountRequest } from '../../../utils/auth/apiClient';

export const config = { api: { bodyParser: { sizeLimit: '16kb' } } };

const isDate = (value) => typeof value === 'string' && value.length <= 40 && !Number.isNaN(Date.parse(value));

// POST { banner, seen }: hide the "out of date" notice of the last banner (its date) until there is more than `seen`
export default async function handler(req, res) {
  const { supabase, user } = await requireAccountRequest(req, res);
  if (!user) return;
  const { banner, seen: rawSeen } = req.body ?? {};
  const seen = readNews(rawSeen);
  if (!isDate(banner) || !hasNews(seen)) return res.status(400).json({ error: 'No notice to dismiss' });

  const problem = await updatePreferences(supabase, user.id, { dismissedNotice: { banner, seen } });
  if (problem) {
    console.error('[Account] Notice write failed:', problem);
    return res.status(500).json({ error: 'Could not dismiss this notice. Please try again.' });
  }
  return res.status(200).json({ dismissed: true });
}
