import axios from 'axios';
import RedisCacheUtils from '../../utils/redisCacheUtils.js';
import { QUERY_MAP } from './queryBuilder.js';
import { isTransientStatus } from '../../utils/generationCountUtils.js';
import { isUnusableErrorBody } from '../../utils/graphqlUtils.js';

const VALIDATION_CACHE_TTL = 3600; // 1 hour
const VALIDATION_TIMEOUT_MS = 15000; // same as the banner's required queries
const RANK_QUERY = QUERY_MAP.GET_TRAILBLAZER_RANK;

/**
 * Validate username against the Trailhead GraphQL API, with Redis caching.
 * Cache key: validation:{username}, TTL: 1h (only on valid results).
 * A valid profile's rank response also seeds the GET_TRAILBLAZER_RANK query cache.
 *
 * @param {string} username
 * @returns {Promise<{valid: boolean, state: string, message: string}>}
 */
export async function validateUsername(username) {
  if (!username) {
    return { valid: false, state: 'invalid', message: 'Username is required' };
  }

  const cacheKey = `validation:${username}`;
  const cached = await RedisCacheUtils.getCachedQuery(cacheKey);
  if (cached) {
    return cached;
  }

  console.log('Validating username via GraphQL:', username);

  let result;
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
      result = { valid: true, state: 'ok', message: 'Username is valid' };
      // Same entry performQueriesWithCache reads, so the banner's rank fetch that follows is a cache hit
      RedisCacheUtils.setSlidingCachedQuery(RedisCacheUtils.generateCacheKey(username, RANK_QUERY.query, variables), {
        data: responseData,
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
      }).catch(() => {});
    }
  } catch (error) {
    console.error('Error validating username:', error);
    // no answer, a timeout, a rate limit or a 5xx: Trailhead's problem, not the username's
    result = {
      valid: false,
      state: 'invalid',
      message: 'Internal server error',
      unavailable: isTransientStatus(error?.response?.status ?? 0),
    };
  }

  if (result.valid) {
    await RedisCacheUtils.setCachedQuery(cacheKey, result, VALIDATION_CACHE_TTL);
  }

  return result;
}

/**
 * Validate request content length.
 *
 * @param {number} contentLength - Content-Length header value in bytes
 * @param {number} maxBytes - Maximum allowed size (default: 5MB)
 * @returns {{valid: boolean, error?: string}}
 */
export function validateContentLength(contentLength, maxBytes = 5 * 1024 * 1024) {
  if (contentLength > maxBytes) {
    return { valid: false, error: 'Request entity too large. Maximum payload size is 5MB' };
  }
  return { valid: true };
}
