import { validateUsername } from '../../banner/api/validators';
import { checkRateLimit } from '../../utils/rateLimit';
import { TRAILHEAD_NOT_ANSWERING } from '../../utils/usernameValidation';

export default async function handler(req, res) {
  const { allowed, retryAfterSeconds } = await checkRateLimit(req, 'validateUsername');
  if (!allowed) {
    res.setHeader('Retry-After', String(retryAfterSeconds));
    return res.status(429).json({
      valid: false,
      state: 'invalid',
      message: 'Too many requests. Please wait a moment and try again.',
    });
  }

  const { username } = req.query;
  console.debug('validating:', username);

  const validationResult = await validateUsername(username);

  const statusCode =
    validationResult.state === 'invalid' && validationResult.message === TRAILHEAD_NOT_ANSWERING ? 500 : 200;

  const { thUserId, ...publicResult } = validationResult;
  return res.status(statusCode).json(publicResult);
}
