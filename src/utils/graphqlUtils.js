import axios from 'axios';
import RedisCacheUtils from './redisCacheUtils.js';

// Community stats can take 5 to 10s or more for very active members, and a slower
// banner beats one without them: optional queries (the Trailblazer Community API,
// see queryBuilder) wait as long as required ones. After several network/HTTP
// failures in a row their endpoint is skipped for a minute, so a dead or hanging
// API doesn't slow down every banner. One slow user must not trip it, hence the
// threshold. State is per warm serverless instance.
const QUERY_TIMEOUT_MS = 15000;
const OPTIONAL_OUTAGE_THRESHOLD = 3;
const OPTIONAL_OUTAGE_SKIP_MS = 60000;
const optionalEndpointState = new Map(); // url -> { failures, skipUntil }

function isOptionalEndpointSkipped(url) {
  return (optionalEndpointState.get(url)?.skipUntil || 0) > Date.now();
}

function recordOptionalEndpointResult(url, ok) {
  if (ok) {
    optionalEndpointState.delete(url);
    return;
  }
  const state = optionalEndpointState.get(url) || { failures: 0, skipUntil: 0 };
  state.failures++;
  if (state.failures >= OPTIONAL_OUTAGE_THRESHOLD) {
    state.failures = 0;
    state.skipUntil = Date.now() + OPTIONAL_OUTAGE_SKIP_MS;
  }
  optionalEndpointState.set(url, state);
}

// GraphQL error codes that mean "this user has no data here", not "the API is unavailable"
const USER_LEVEL_ERROR_CODES = new Set(['USER_NOT_FOUND', 'NOT_FOUND']);

/**
 * True when a GraphQL body carries errors and no usable data
 * (e.g. `{ errors: [{ message: 'Service unavailable' }], data: null }`).
 */
export function isUnusableErrorBody(body) {
  if (!body?.errors?.length) return false;
  if (body.errors.every((e) => USER_LEVEL_ERROR_CODES.has(e?.extensions?.code))) return false;
  return !body.data || Object.values(body.data).every((value) => value == null);
}

class GraphQLUtils {
  static async performQueries(queries) {
    return await Promise.all(
      queries.map((query) =>
        axios.post(
          query.url,
          { query: query.query, variables: query.variables },
          {
            headers: {
              'Content-Type': 'application/json',
            },
            timeout: 15000, // 15 second timeout (reasonable for GraphQL)
          }
        )
      )
    );
  }

  /**
   * Perform GraphQL queries with Redis caching
   * Returns cached results when available, falls back to GraphQL API otherwise
   *
   * @param {Array} queries - Array of query objects with { name, query, variables, url, optional }.
   *   A query fails on a network/HTTP error (429 included), a non-JSON body, or a GraphQL error body
   *   without data (the last two are thrown with `response.status` 503, or 429 for a rate limit).
   *   A failed `optional` query resolves to null instead of rejecting the whole batch, and its name
   *   is listed in `failedQueries`; a failed required query rejects
   * @param {string} username - Username for cache key generation
   * @param {Object} [options]
   * @param {number} [options.ttlSeconds] - Cache TTL override (defaults to RedisCacheUtils.CACHE_TTL_SECONDS),
   *   reset on each cache hit up to RedisCacheUtils.MAX_TTL_SECONDS of total lifetime
   * @returns {Object} { responses, failedQueries, timingBreakdown, cacheSummary }
   */
  static async performQueriesWithCache(queries, username, { ttlSeconds } = {}) {
    const timingBreakdown = [];
    const cacheErrors = [];
    const failedQueries = [];
    let cacheHits = 0;
    let cacheMisses = 0;

    // Check if Redis is available
    const redisAvailable = await RedisCacheUtils.isAvailable();

    // Process each query with caching
    const queryPromises = queries.map(async (query, index) => {
      const queryStart = new Date().getTime();
      const queryName = RedisCacheUtils.extractQueryName(query.query) || `Query_${index}`;

      let result = null;
      let cacheHit = false;
      let source = 'graphql';

      // Try cache first if Redis is available
      if (redisAvailable) {
        const cacheKey = RedisCacheUtils.generateCacheKey(username, query.query, query.variables);

        try {
          const cached = await RedisCacheUtils.getSlidingCachedQuery(cacheKey);
          if (cached) {
            result = cached;
            cacheHit = true;
            source = 'cache';
            cacheHits++;
          }
        } catch (error) {
          cacheErrors.push(RedisCacheUtils.handleRedisError(error, 'read', queryName));
        }
      }

      const label = query.name || queryName;

      // Optional endpoint failed recently: skip it instead of waiting on it again
      if (!result && query.optional && isOptionalEndpointSkipped(query.url)) {
        failedQueries.push(label);
        source = 'skipped';
      } else if (!result) {
        // Fetch from GraphQL if not cached
        try {
          const graphqlResponse = await axios.post(
            query.url,
            { query: query.query, variables: query.variables },
            {
              headers: {
                'Content-Type': 'application/json',
              },
              timeout: QUERY_TIMEOUT_MS,
            }
          );

          // The errors below carry an HTTP-like `response`, so callers handle them as a 429 or a 503.
          // A non-GraphQL body (e.g. an HTML page after a redirect) means the API is gone
          if (typeof graphqlResponse.data !== 'object' || graphqlResponse.data === null) {
            const bodyError = new Error(`Unexpected non-JSON response from ${query.url}`);
            bodyError.response = { status: 503 };
            throw bodyError;
          }
          // A 200 with only errors (rate limit, service unavailable...): no data, but
          // possibly user-specific, so don't skip the endpoint for everyone
          if (isUnusableErrorBody(graphqlResponse.data)) {
            const { errors } = graphqlResponse.data;
            const bodyError = new Error(errors[0]?.message || 'GraphQL error');
            bodyError.isGraphQLErrorBody = true;
            bodyError.response = {
              status: errors.some((e) => e?.extensions?.code === 'TOO_MANY_REQUESTS') ? 429 : 503,
              data: graphqlResponse.data,
            };
            throw bodyError;
          }

          result = graphqlResponse;
          cacheMisses++;
          if (query.optional) recordOptionalEndpointResult(query.url, true);

          // Store in cache asynchronously (non-blocking)
          // Only cache the serializable parts (avoid circular references)
          // Skip responses with GraphQL errors (e.g. rate limits) so a transient
          // failure isn't served from cache for the whole TTL. Skip private
          // profiles too: users make their profile public and regenerate right
          // away, and a cached PrivateProfile would keep them "private" until expiry
          const isPrivateProfile = graphqlResponse.data?.data?.profile?.__typename === 'PrivateProfile';
          if (redisAvailable && !graphqlResponse.data?.errors?.length && !isPrivateProfile) {
            const cacheKey = RedisCacheUtils.generateCacheKey(username, query.query, query.variables);
            const serializableResponse = {
              data: graphqlResponse.data,
              status: graphqlResponse.status,
              statusText: graphqlResponse.statusText,
              headers: graphqlResponse.headers,
            };
            RedisCacheUtils.setSlidingCachedQuery(cacheKey, serializableResponse, ttlSeconds).catch((error) => {
              cacheErrors.push(RedisCacheUtils.handleRedisError(error, 'write', queryName));
            });
          }
        } catch (error) {
          // Required query errors are handled by the caller
          if (!query.optional) throw error;
          console.warn(
            `[GraphQL] Optional query ${label} failed, continuing without it:`,
            error?.response?.status || error?.code || error?.message
          );
          // An error body means the API answered, so it isn't down
          recordOptionalEndpointResult(query.url, !!error.isGraphQLErrorBody);
          failedQueries.push(label);
          source = 'error';
        }
      }

      const queryTime = new Date().getTime() - queryStart;

      // Track timing for this query
      timingBreakdown.push({
        queryName,
        url: query.url,
        cache_hit: cacheHit,
        time_ms: queryTime,
        source,
        timestamp: new Date().toISOString(),
      });

      return result;
    });

    // Execute all queries in parallel
    const responses = await Promise.all(queryPromises);

    // Calculate cache summary with actual timing data
    const totalQueries = queries.length;
    const cacheHitRate = totalQueries > 0 ? cacheHits / totalQueries : 0;

    // Calculate actual average times from this request
    const hitTimes = timingBreakdown.filter((t) => t.cache_hit).map((t) => t.time_ms);
    // Failed/skipped optional queries are neither hits nor misses
    const missTimes = timingBreakdown.filter((t) => t.source === 'graphql').map((t) => t.time_ms);

    const avgCacheHitTime = hitTimes.length > 0 ? hitTimes.reduce((a, b) => a + b, 0) / hitTimes.length : 0;
    const avgCacheMissTime = missTimes.length > 0 ? missTimes.reduce((a, b) => a + b, 0) / missTimes.length : 0;

    const cacheSummary = {
      total_queries: totalQueries,
      cache_hits: cacheHits,
      cache_misses: cacheMisses,
      cache_hit_rate: parseFloat(cacheHitRate.toFixed(3)),
      avg_cache_hit_time_ms: Math.round(avgCacheHitTime),
      avg_cache_miss_time_ms: Math.round(avgCacheMissTime),
      redis_available: redisAvailable,
      failed_queries: failedQueries.length,
      errors: cacheErrors,
    };

    // Log cache performance
    if (redisAvailable) {
      const perfSummary = cacheHits > 0 ? `Avg Hit: ${cacheSummary.avg_cache_hit_time_ms}ms` : '';
      const missInfo = cacheMisses > 0 ? `Avg Miss: ${cacheSummary.avg_cache_miss_time_ms}ms` : '';
      const timingInfo = [perfSummary, missInfo].filter(Boolean).join(' | ');

      console.log(
        `[Redis Cache] User: ${username} | ` +
          `Queries: ${totalQueries} | Hits: ${cacheHits} | Misses: ${cacheMisses} | ` +
          `Hit Rate: ${(cacheHitRate * 100).toFixed(1)}%` +
          (timingInfo ? ` | ${timingInfo}` : '')
      );
    }

    return {
      responses,
      failedQueries,
      timingBreakdown,
      cacheSummary,
    };
  }
}

export default GraphQLUtils;
