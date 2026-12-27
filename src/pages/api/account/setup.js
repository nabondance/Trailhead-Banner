import { requireAccountRequest } from '../../../utils/auth/apiClient';
import { updatePreferences } from '../../../utils/account/preferences';
import { readSetup } from '../../../utils/bannerSetup';

export const config = { api: { bodyParser: { sizeLimit: '16kb' } } };

// POST { setup }: keep a banner setup in the signed-in account, in place of the previous one. `null` clears it
export default async function handler(req, res) {
  const { supabase, user } = await requireAccountRequest(req, res);
  if (!user) return;
  const { setup } = req.body ?? {};
  if (typeof setup !== 'object') return res.status(400).json({ error: 'No setup to save' });

  // Rebuilt field by field, so nothing else (an uploaded image, unknown keys) reaches the database
  const kept = setup ? readSetup(setup) : undefined;
  const problem = await updatePreferences(supabase, user.id, { setup: kept });
  if (problem) {
    console.error('[Account] Setup write failed:', problem);
    return res.status(500).json({ error: 'Could not save your setup. Please try again.' });
  }
  return res.status(200).json({ setup: kept ?? null });
}
