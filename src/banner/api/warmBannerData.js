import RedisCacheUtils from '../../utils/redisCacheUtils';
import { buildStandardQueries } from './queryBuilder';
import { fetchUserData } from './shared';
import { validateUsername } from './validators';

const WARM_PAUSE_SECONDS = 300;

/**
 * Puts in the Redis cache the Trailhead data a banner with these options needs, so the first one is faster. Run it
 * after the response is sent; it never throws. The sfdx-hardis badge is left out: it is quick to read, and its module
 * brings the native canvas into the page.
 */
export async function warmBannerData(options) {
  try {
    if (!(await RedisCacheUtils.isAvailable())) return;
    // Failed lookups are not cached: without this, each reload would ask Trailhead again
    const key = `warmed:${options.username}`;
    if (await RedisCacheUtils.getCachedQuery(key)) return;
    await RedisCacheUtils.setCachedQuery(key, true, WARM_PAUSE_SECONDS);
    if (!(await validateUsername(options.username)).valid) return;
    await fetchUserData(buildStandardQueries(options.username, options), options.username);
  } catch (error) {
    console.warn('[Banner] Warming the cache failed:', error.message);
  }
}
