import { requireAccountRequest } from '../../../utils/auth/apiClient';
import { displayUser } from '../../../utils/auth/displayUser';

const PROFILE_COLUMNS =
  'trailhead_username, th_user_id, th_verified_at, github_username, preferences, email_notifications';

export default async function handler(req, res) {
  const { supabase, user } = await requireAccountRequest(req, res, ['GET']);
  if (!user) return;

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
    display: displayUser(user),
    profile,
    sessionExpiresAt: data.session?.expires_at ?? null,
  });
}
