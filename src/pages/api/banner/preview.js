import { waitUntil } from '@vercel/functions';
import { isStandardDataCached, normalizeStandardOptions } from '../../../banner/api/validators';
import { createTimingTracker, handleBannerError, sendInvalidUsername } from '../../../banner/api/shared';
import { drawStandardBanner } from '../../../banner/api/standardBanner';
import { checkSponsor } from '../../../utils/account/githubSponsor';
import { readWatermarkAccess } from '../../../utils/account/watermark';
import { requireApiUser } from '../../../utils/auth/apiClient';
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

  const options = normalizeStandardOptions(req.body);
  if (!options.username || typeof options.username !== 'string')
    return res.status(400).json({ error: 'Username is required', validationError: true });

  const { user } = await requireApiUser(req, res);
  if (!user) return;

  const timings = createTimingTracker();
  try {
    // A preview that needs data not read yet costs Trailhead as much as a banner
    if (!(await isStandardDataCached(options)) && !(await enforceRateLimit(req, res, 'standard'))) return;

    timings.start('total');
    const access = options.displayWatermark === false ? await readWatermarkAccess(() => user) : null;
    const { invalid, unavailable, imageUrl, certificationsCoveredOn } = await drawStandardBanner(options, {
      timings,
      preview: true,
      unmarkedFor: access?.thUserId,
    });
    timings.end('total');
    if (access?.outdated) waitUntil(checkSponsor(user));
    if (invalid) return sendInvalidUsername(res, { invalid, unavailable });
    return res.status(200).json({ imageUrl, certificationsCoveredOn, timings: timings.get() });
  } catch (error) {
    return handleBannerError(error, res, 'banner preview', { username: options.username });
  }
}
