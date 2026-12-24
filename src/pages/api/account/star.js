import { enforceRateLimit } from '../../../utils/rateLimit';
import { requireApiUser } from '../../../utils/auth/apiClient';
import { checkStar, starCheckCooldown } from '../../../utils/account/githubStar';

export const config = { api: { bodyParser: { sizeLimit: '16kb' } } };

// POST: check now whether the signed-in account's GitHub user starred the repository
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
  const { user } = await requireApiUser(req, res);
  if (!user) return;

  const wait = await starCheckCooldown(user.id);
  if (wait) {
    res.setHeader('Retry-After', String(wait));
    return res.status(429).json({ error: `Please wait ${wait} seconds and check again.` });
  }
  return res.status(200).json(await checkStar(user, { fresh: true }));
}
