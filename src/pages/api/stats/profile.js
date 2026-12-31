import { validateUsername } from '../../../banner/api/validators';
import { SERVER_ENV } from '../../../utils/envUtils';
import { enforceRateLimit } from '../../../utils/rateLimit';
import { fetchStatsProfile } from '../../../utils/statsProfile';
import { REWIND_LINK_USERNAME } from '../../../utils/usernameValidation';

// The configurator of Trailhead Stats, the only other site that may read this
const STATS_ORIGIN = 'https://nabondance.github.io';
const LOCAL_ORIGIN = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

// What the page tells the user, by the reason there is no profile
const FAILURES = {
  username: [400, 'This is not a Trailhead username'],
  private: [403, 'This profile is private'],
  'not-found': [404, 'This profile does not exist'],
  unavailable: [503, 'Trailhead is temporarily unavailable'],
};

function fail(res, reason) {
  const [status, message] = FAILURES[reason];
  return res.status(status).json({ error: reason, message });
}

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
    return fail(res, 'username');
  }

  const { valid, state, unavailable: isDown } = await validateUsername(username);
  if (isDown) return fail(res, 'unavailable');
  if (!valid) return fail(res, state === 'private' ? 'private' : 'not-found');

  try {
    const profile = await fetchStatsProfile(username);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json(profile);
  } catch (error) {
    console.error('[Stats profile] No data:', error?.response?.status || error?.code || error?.message);
    // no reason: a request to Trailhead failed or timed out
    return fail(res, error.reason ?? 'unavailable');
  }
}
