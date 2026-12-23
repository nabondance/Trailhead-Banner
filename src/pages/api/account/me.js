import { enforceRateLimit } from '../../../utils/rateLimit';
import { getApiUser } from '../../../utils/auth/apiClient';

const PROFILE_COLUMNS =
  'trailhead_username, th_user_id, th_verified_at, github_username, preferences, email_notifications';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!(await enforceRateLimit(req, res, 'account'))) return;

  res.setHeader('Cache-Control', 'private, no-store');
  const { supabase, user } = await getApiUser(req, res);
  if (!user) return res.status(401).json({ error: 'Not signed in' });

  // Read with the user's session: RLS only returns their own row
  const { data: profile, error } = await supabase
    .from('profiles')
    .select(PROFILE_COLUMNS)
    .eq('id', user.id)
    .maybeSingle();
  if (error) {
    console.error('[Account] Profile read failed:', error.message);
    return res.status(500).json({ error: 'Could not load the profile' });
  }

  const { data } = await supabase.auth.getSession();
  return res.status(200).json({
    user: { id: user.id, email: user.email, providers: user.app_metadata?.providers ?? [] },
    profile,
    sessionExpiresAt: data.session?.expires_at ?? null,
  });
}
