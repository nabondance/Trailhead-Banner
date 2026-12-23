import { enforceRateLimit } from '../../../utils/rateLimit';
import { getApiUser } from '../../../utils/auth/apiClient';
import { readSetup } from '../../../utils/bannerSetup';

export const config = { api: { bodyParser: { sizeLimit: '16kb' } } };

// POST { setup }: keep a banner setup in the signed-in account, in place of the previous one. `null` clears it
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  // JSON only: a cross-origin JSON POST needs a CORS preflight, which a plain HTML form cannot send
  if (!req.headers['content-type']?.startsWith('application/json')) {
    return res.status(415).json({ error: 'Send JSON' });
  }
  const { setup } = req.body ?? {};
  if (typeof setup !== 'object') return res.status(400).json({ error: 'No setup to save' });
  if (!(await enforceRateLimit(req, res, 'account'))) return;

  res.setHeader('Cache-Control', 'private, no-store');
  const { supabase, user } = await getApiUser(req, res);
  if (!user) return res.status(401).json({ error: 'Your session has ended. Sign in again.' });

  // Rebuilt field by field, so nothing else (an uploaded image, unknown keys) reaches the database
  const preferences = setup ? { setup: readSetup(setup) } : {};
  // The user's own session: RLS limits the update to their row
  const { data: saved, error } = await supabase
    .from('profiles')
    .update({ preferences })
    .eq('id', user.id)
    .select('id')
    .maybeSingle();
  if (error || !saved) {
    console.error('[Account] Setup write failed:', error?.message ?? 'no row updated');
    return res.status(500).json({ error: 'Could not save your setup. Please try again.' });
  }
  return res.status(200).json({ setup: preferences.setup ?? null });
}
