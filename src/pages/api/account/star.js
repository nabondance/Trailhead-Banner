import { requireAccountRequest } from '../../../utils/auth/apiClient';
import { checkStar, starCheckCooldown } from '../../../utils/account/githubStar';

export const config = { api: { bodyParser: { sizeLimit: '16kb' } } };

// POST: check now whether the signed-in account's GitHub user starred the repository
export default async function handler(req, res) {
  const { user } = await requireAccountRequest(req, res);
  if (!user) return;

  const wait = await starCheckCooldown(user.id);
  if (wait) {
    res.setHeader('Retry-After', String(wait));
    return res.status(429).json({ error: `Please wait ${wait} seconds and check again.` });
  }
  return res.status(200).json(await checkStar(user, { fresh: true }));
}
