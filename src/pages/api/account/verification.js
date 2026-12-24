import { enforceRateLimit } from '../../../utils/rateLimit';
import { requireApiUser } from '../../../utils/auth/apiClient';
import { addPastProgress } from '../../../utils/account/pastProgress';
import {
  findCode,
  forgetCode,
  giveCode,
  oneCheckAtATime,
  readCode,
  saveVerified,
} from '../../../utils/account/verification';
import { supabase as serviceClient } from '../../../utils/supabaseUtils';

export const config = { api: { bodyParser: { sizeLimit: '16kb' } } };

const REFUSED = {
  absent: "The code isn't in your company name yet. Save your Trailhead profile, then check again.",
  private: 'Your Trailhead profile is private. Make it public, then check again.',
  changed: 'This username no longer leads to the profile you saved. Save your username again.',
};

async function check(res, { userId, thUserId, username, code }) {
  let answer;
  try {
    answer = await findCode({ username, thUserId, code });
  } catch (error) {
    console.error('[Account] Verification check failed:', error.message);
    return res.status(503).json({ error: "Trailhead isn't answering right now. Please try again in a few minutes." });
  }
  if (answer !== 'found') return res.status(422).json({ error: REFUSED[answer] });

  // Before the profile is marked as verified: if it fails, the same code can be checked again
  await addPastProgress({ userId, thUserId, username });
  if (!(await saveVerified(userId, thUserId))) return res.status(422).json({ error: REFUSED.changed });
  await forgetCode(userId).catch((error) => console.error('[Account] Code not removed:', error.message));
  return res.status(200).json({ verified: true });
}

// POST: get a code to add to the claimed Trailhead profile. PUT: look for it there
export default async function handler(req, res) {
  if (req.method !== 'POST' && req.method !== 'PUT') {
    res.setHeader('Allow', 'POST, PUT');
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

  try {
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('trailhead_username, th_user_id, th_verified_at')
      .eq('id', user.id)
      .single();
    if (error) throw new Error(error.message);
    const { trailhead_username: username, th_user_id: thUserId, th_verified_at: verifiedAt } = profile;
    if (!username || !thUserId) return res.status(400).json({ error: 'Save your Trailhead username first.' });
    if (verifiedAt) return res.status(200).json({ verified: true });

    if (req.method === 'POST') return res.status(200).json({ code: await giveCode(user.id, thUserId) });

    const code = await readCode(user.id, thUserId);
    if (!code) return res.status(410).json({ error: 'This code has expired. Get a new one.' });
    const { wait } = await oneCheckAtATime(user.id, () => check(res, { userId: user.id, thUserId, username, code }));
    if (wait) {
      res.setHeader('Retry-After', String(wait));
      return res.status(429).json({ error: `Please wait ${wait} seconds and check again.` });
    }
  } catch (error) {
    console.error('[Account] Verification failed:', error.message);
    return res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
}
