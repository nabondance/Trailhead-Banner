import axios from 'axios';
import RedisCacheUtils from '../../utils/redisCacheUtils.js';
import { buildStandardQueries, QUERY_MAP } from './queryBuilder.js';
import { cacheGraphqlResponse, isUnusableErrorBody } from '../../utils/graphqlUtils.js';
import { MAX_USERNAME_LENGTH, TRAILHEAD_NOT_ANSWERING } from '../../utils/usernameValidation.js';

const VALIDATION_CACHE_TTL = 3600; // 1 hour
const VALIDATION_TIMEOUT_MS = 8000; // one rank query; must fit validate-username's 10 s function
const RANK_QUERY = QUERY_MAP.GET_TRAILBLAZER_RANK;
// The most counters a banner lays out (getCountersConfig); the form offers fewer
const MAX_REQUEST_COUNTERS = 6;

const validationKey = (username) => `validation:v2:${username}`; // v2: valid results carry thUserId

/**
 * Whether the cache holds what a banner with these options needs, so that drawing it asks Trailhead nothing. Optional
 * queries don't count: a failed one is never cached.
 */
export async function isStandardDataCached(options) {
  const { username } = options;
  if (typeof username !== 'string' || username.length > MAX_USERNAME_LENGTH) return false;
  const queries = buildStandardQueries(username, options).filter(({ optional }) => !optional);
  return RedisCacheUtils.hasAll([
    validationKey(username),
    ...queries.map(({ query, variables }) => RedisCacheUtils.generateCacheKey(username, query, variables)),
  ]);
}

/**
 * The body of a standard banner request with a `counterOrder` that is safe to read: a list of strings, cut to what a
 * banner can lay out (each entry costs a drawing). `{}` when the body is not an object.
 */
export function normalizeStandardOptions(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return {};
  return {
    ...body,
    counterOrder: Array.isArray(body.counterOrder)
      ? body.counterOrder.filter((id) => typeof id === 'string').slice(0, MAX_REQUEST_COUNTERS)
      : [],
  };
}

/**
 * Validate username against the Trailhead GraphQL API, with Redis caching.
 * Cache key: validation:v2:{username}, TTL: 1h (only on valid results).
 * A valid profile's rank response also seeds the GET_TRAILBLAZER_RANK query cache.
 *
 * @param {string} username
 * @param {Object} [options]
 * @param {boolean} [options.fresh] - Skip the cached result: a username can change hands
 *   within the cache TTL, so account claims must read the current profile
 * @returns {Promise<{valid: boolean, state: string, message: string, thUserId?: string}>}
 *   `thUserId` (valid profiles only): the profile's stable Trailhead user ID
 */
export async function validateUsername(username, { fresh = false } = {}) {
  if (!username || typeof username !== 'string') {
    return { valid: false, state: 'invalid', message: 'Username is required' };
  }
  if (username.length > MAX_USERNAME_LENGTH) {
    return { valid: false, state: 'invalid', message: 'Username is too long' };
  }

  const cacheKey = validationKey(username);
  const cached = fresh ? null : await RedisCacheUtils.getCachedQuery(cacheKey);
  if (cached) {
    return cached;
  }

  console.log('Validating username via GraphQL:', username);

  let result;
  let rankSeed;
  try {
    const variables = RANK_QUERY.buildVariables(username, {});
    const response = await axios.post(
      RANK_QUERY.url,
      { query: RANK_QUERY.query, variables },
      { headers: { 'Content-Type': 'application/json' }, timeout: VALIDATION_TIMEOUT_MS }
    );

    const responseData = response.data;

    if (isUnusableErrorBody(responseData)) {
      // a 200 carrying only an error (rate limit, service unavailable): Trailhead's
      // problem, not the username's (a missing profile comes with a NOT_FOUND code)
      result = {
        valid: false,
        state: 'invalid',
        message: 'Trailhead is temporarily unavailable, please try again in a few minutes',
        unavailable: true,
      };
    } else if (responseData.errors || !responseData.data?.profile) {
      result = {
        valid: false,
        state: 'invalid',
        message: `Trailhead profile does not exist for username: ${username}`,
      };
    } else if (responseData.data.profile.__typename === 'PrivateProfile') {
      result = {
        valid: false,
        state: 'private',
        message: `Trailhead profile is private for username '${username}', see How-To`,
      };
    } else {
      result = { valid: true, state: 'ok', message: 'Username is valid', thUserId: responseData.data.profile.id };
      // The banner's rank fetch that follows is then a cache hit
      rankSeed = cacheGraphqlResponse(username, RANK_QUERY.query, variables, responseData).catch(() => {});
    }
  } catch (error) {
    console.error('Error validating username:', error);
    // no answer, a timeout or an HTTP error: Trailhead's problem, not the
    // username's (a missing profile is a normal answer with a NOT_FOUND code)
    result = { valid: false, state: 'invalid', message: TRAILHEAD_NOT_ANSWERING, unavailable: true };
  }

  if (result.valid) {
    // Awaited so the rank entry is there when the banner reads it; both writes share one round trip
    await Promise.all([rankSeed, RedisCacheUtils.setCachedQuery(cacheKey, result, VALIDATION_CACHE_TTL)]);
  }

  return result;
}
