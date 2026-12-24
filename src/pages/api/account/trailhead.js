import { enforceRateLimit } from '../../../utils/rateLimit';
import { requireApiUser } from '../../../utils/auth/apiClient';
import { validateUsername } from '../../../banner/api/validators';
import { REWIND_LINK_USERNAME, validateUsernameFormat } from '../../../utils/usernameValidation';
import { supabase as serviceClient } from '../../../utils/supabaseUtils';

const PROFILE_COLUMNS = 'trailhead_username, th_user_id, th_verified_at';

export const config = { api: { bodyParser: { sizeLimit: '16kb' } } };

// POST { username }: claim a Trailhead profile for the signed-in account
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  // JSON only: a cross-origin JSON POST needs a CORS preflight, which a plain HTML form cannot send
  if (!req.headers['content-type']?.startsWith('application/json')) {
    return res.status(415).json({ error: 'Send JSON' });
  }
  if (!(await enforceRateLimit(req, res, 'account'))) return;

  res.setHeader('Cache-Control', 'private, no-store');
  const { supabase, user } = await requireApiUser(req, res);
  if (!user) return;
  if (!serviceClient) return res.status(503).json({ error: 'Accounts are not available' });

  const username = typeof req.body?.username === 'string' ? req.body.username.trim().toLowerCase() : '';
  const format = validateUsernameFormat(username);
  if (!format.valid) return res.status(400).json({ error: format.message, state: format.state });
  if (!REWIND_LINK_USERNAME.test(username)) {
    return res.status(400).json({ error: 'Enter a valid Trailhead username', state: 'invalid' });
  }

  const profile = await validateUsername(username, { fresh: true });
  if (!profile.valid) {
    return res.status(profile.unavailable ? 503 : 422).json({ error: profile.message, state: profile.state });
  }
  if (!profile.thUserId) {
    return res.status(503).json({ error: 'Could not read the Trailhead profile, try again', state: 'invalid' });
  }

  const { data: current, error: readError } = await supabase
    .from('profiles')
    .select('th_user_id')
    .eq('id', user.id)
    .maybeSingle();
  if (readError || !current) {
    console.error('[Account] Profile read failed:', readError?.message ?? 'no profile row');
    return res.status(500).json({ error: 'Could not load the profile' });
  }

  // Same th_user_id = same Trailhead profile (renamed or re-typed): a verification still holds
  const sameProfile = current.th_user_id === profile.thUserId;
  // Service role: these columns are not writable with the user's session (see docs/accounts.md)
  const claim = serviceClient
    .from('profiles')
    .update({
      trailhead_username: username,
      th_user_id: profile.thUserId,
      ...(!sameProfile && { th_verified_at: null }),
    })
    .eq('id', user.id);
  // Kept only if the account still has that profile: another claim could have been saved meanwhile
  const { data: saved, error: writeError } = await (sameProfile ? claim.eq('th_user_id', profile.thUserId) : claim)
    .select(PROFILE_COLUMNS)
    .single();
  if (writeError) {
    console.error('[Account] Username claim failed:', writeError.message);
    return res.status(500).json({ error: 'Could not save the username' });
  }

  return res.status(200).json({ profile: saved });
}
