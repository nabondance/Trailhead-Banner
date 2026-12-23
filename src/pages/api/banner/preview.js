import { isStandardDataCached, validateContentLength } from '../../../banner/api/validators';
import { createTimingTracker, handleBannerError } from '../../../banner/api/shared';
import { drawStandardBanner } from '../../../banner/api/standardBanner';
import { getApiUser } from '../../../utils/auth/apiClient';
import { enforceRateLimit } from '../../../utils/rateLimit';

export const config = { api: { bodyParser: { sizeLimit: '5mb' } } };

// POST (signed-in users): same body as /api/banner/standard, a half-size image back. Not a generation: nothing is logged
// in `banners`
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!(await enforceRateLimit(req, res, 'preview'))) return;

  const size = validateContentLength(parseInt(req.headers['content-length'] || '0'));
  if (!size.valid) return res.status(413).json({ error: size.error });

  const options = req.body || {};
  if (!options.username || typeof options.username !== 'string')
    return res.status(400).json({ error: 'Username is required', validationError: true });

  const { user } = await getApiUser(req, res);
  if (!user) return res.status(401).json({ error: 'Your session has ended. Sign in again.' });

  // A preview that needs data not read yet costs Trailhead as much as a banner
  if (!(await isStandardDataCached(options)) && !(await enforceRateLimit(req, res, 'standard'))) return;

  const timings = createTimingTracker();
  try {
    timings.start('total');
    const { invalid, imageUrl } = await drawStandardBanner(options, { timings, preview: true });
    timings.end('total');
    if (invalid) return res.status(400).json({ error: invalid, validationError: true });
    return res.status(200).json({ imageUrl, timings: timings.getAll() });
  } catch (error) {
    return handleBannerError(error, res, 'banner preview', { username: options.username });
  }
}
