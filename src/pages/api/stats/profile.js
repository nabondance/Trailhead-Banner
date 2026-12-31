import { handleBannerError } from '../../../banner/api/shared';
import { validateUsername } from '../../../banner/api/validators';
import { SERVER_ENV } from '../../../utils/envUtils';
import { enforceRateLimit } from '../../../utils/rateLimit';
import { fetchStatsProfile, IncompleteProfileError } from '../../../utils/statsProfile';
import { REWIND_LINK_USERNAME } from '../../../utils/usernameValidation';

// The configurator of Trailhead Stats, the only other site that may read this
const STATS_ORIGIN = 'https://nabondance.github.io';
const LOCAL_ORIGIN = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

function isAllowedOrigin(origin) {
  if (origin === STATS_ORIGIN) return true;
  return SERVER_ENV !== 'production' && LOCAL_ORIGIN.test(origin ?? '');
}

function setCorsHeaders(origin, res) {
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Methods', 'POST');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Max-Age', '86400');
}

/**
 * The public profile data of one Trailblazer, for the card preview of the
 * Trailhead Stats configurator: Trailhead does not let other websites read it.
 * Nothing is saved, apart from the short cache of the Trailhead answers.
 */
export default async function handler(req, res) {
  res.setHeader('Vary', 'Origin');
  const { origin } = req.headers;
  // before any request to Trailhead: its rate limit is shared by every user
  if (!isAllowedOrigin(origin)) {
    return res.status(403).json({ error: 'origin', message: 'Only for the Trailhead Stats configurator' });
  }
  setCorsHeaders(origin, res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return res.status(405).json({ error: 'method', message: 'Only POST requests are supported' });
  }
  if (!(await enforceRateLimit(req, res, 'statsProfile'))) return;

  const { username: rawUsername } = req.body || {};
  const username = typeof rawUsername === 'string' ? rawUsername.trim().toLowerCase() : '';
  if (!REWIND_LINK_USERNAME.test(username)) {
    return res.status(400).json({ error: 'username', message: 'This is not a Trailhead username' });
  }

  const unavailable = () =>
    res.status(503).json({ error: 'unavailable', message: 'Trailhead is temporarily unavailable' });

  const { valid, state, unavailable: isDown } = await validateUsername(username);
  if (isDown) return unavailable();
  if (state === 'private') return res.status(403).json({ error: 'private', message: 'This profile is private' });
  if (!valid) return res.status(404).json({ error: 'not-found', message: 'This profile does not exist' });

  try {
    const profile = await fetchStatsProfile(username);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json(profile);
  } catch (error) {
    if (error instanceof IncompleteProfileError) {
      console.error(`[Stats profile] Incomplete Trailhead answer: ${error.message}`);
      return unavailable();
    }
    return handleBannerError(error, res, 'stats profile', { username });
  }
}
