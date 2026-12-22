import { generateStandardBanner } from '../../../banner/renderers/standardBanner';
import { waitUntil } from '@vercel/functions';
import SupabaseUtils from '../../../utils/supabaseUtils';
import { getMaintenanceInfoMessages } from '../../../utils/certificationMaintenanceUtils';
import { validateUsername, validateContentLength } from '../../../banner/api/validators';
import { buildStandardQueries } from '../../../banner/api/queryBuilder';
import { fetchUserData, createTimingTracker, handleBannerError } from '../../../banner/api/shared';
import { fetchSfdxHardisBadgeBundle } from '../../../utils/sfdxHardisBadgeUtils';
import { enforceRateLimit } from '../../../utils/rateLimit';
import { getRequestUserIdWithoutRefresh } from '../../../utils/auth/requestUserId';
import '../../../utils/fonts.js'; // Register fonts with @napi-rs/canvas

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '5mb',
    },
  },
};

/**
 * Warn when the Trailblazer Community API failed: the banner was still
 * generated, but without the MVP ribbon and with community counters at 0.
 *
 * @param {string[]} failedQueries - Optional queries that failed (see graphqlUtils)
 * @returns {string[]} Warning messages
 */
function getCommunityWarnings(failedQueries = []) {
  const missing = [];
  if (failedQueries.includes('GET_MVP_STATUS')) missing.push('the MVP ribbon');
  if (failedQueries.includes('GET_COMMUNITY_STATS')) missing.push('community counters (answers, followers, groups...)');
  if (missing.length === 0) return [];
  return [
    `Trailblazer Community data is unavailable right now, so ${missing.join(' and ')} could not be loaded. Try again later.`,
  ];
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!(await enforceRateLimit(req, res, 'standard'))) return;

  // Validate content length
  const contentLength = parseInt(req.headers['content-length'] || '0');
  const contentValidation = validateContentLength(contentLength);
  if (!contentValidation.valid) {
    return res.status(413).json({ error: contentValidation.error });
  }

  const startTime = Date.now();
  const timings = createTimingTracker();
  const options = req.body || {};

  try {
    // Validate required fields
    if (!options.username) {
      return res.status(400).json({
        error: 'Username is required',
        validationError: true,
      });
    }

    // Username validation
    timings.start('username_validation');
    const validation = await validateUsername(options.username);
    timings.end('username_validation');

    if (!validation.valid) {
      return res.status(400).json({
        error: validation.message,
        validationError: true,
      });
    }

    // Build and fetch GraphQL queries
    const queries = buildStandardQueries(options.username, options);
    console.log(`[Banner] Required queries (${queries.length}):`, queries.map((q) => q.name).join(', '));

    const [userData, sfdxHardisBadgeBundle] = await Promise.all([
      fetchUserData(queries, options.username),
      options.displaySfdxHardisBadge === false ? Promise.resolve(null) : fetchSfdxHardisBadgeBundle(options.username),
    ]);
    const { responseMap, failedQueries, cacheSummary, timingBreakdown, totalTime } = userData;
    const sfdxHardisBadgesData = sfdxHardisBadgeBundle?.badgesData || null;
    timings.add('graphql_queries_ms', totalTime);
    timings.add('graphql_breakdown', timingBreakdown);
    timings.add('cache_summary', cacheSummary);
    timings.add('sfdx_hardis_badge_ms', sfdxHardisBadgeBundle?.elapsedMs);
    timings.add('sfdx_hardis_badge_timed_out', sfdxHardisBadgeBundle?.timedOut || false);

    // Extract data from GraphQL responses (with fallbacks for queries that weren't executed)
    const rankData = responseMap.GET_TRAILBLAZER_RANK?.data?.data?.profile?.trailheadStats || {};
    // Profile-level scalars live on `profile` itself (siblings of trailheadStats) — stored for analytics
    // The validation knows the profile's ID even when the options don't need the rank query
    const profileData = {
      id: validation.thUserId,
      ...responseMap.GET_TRAILBLAZER_RANK?.data?.data?.profile,
    };
    const certificationsData = responseMap.GET_USER_CERTIFICATIONS?.data?.data?.profile?.credential || {};
    const badgesData = responseMap.GET_TRAILHEAD_BADGES?.data?.data?.profile || {};
    const superbadgesData = responseMap.GET_TRAILHEAD_BADGES_SUPERBADGE?.data?.data?.profile || {};
    const mvpData = responseMap.GET_MVP_STATUS?.data?.data?.profileData || {};
    const stampsData = responseMap.GET_STAMPS?.data?.data?.earnedStamps || {};
    const agentblazerData = responseMap.GET_AGENTBLAZER_RANK?.data?.data?.profile?.trailheadStats || {};
    const communityData = responseMap.GET_COMMUNITY_STATS?.data?.data?.profileData || {};

    // Generate banner (call renderer directly)
    timings.start('image_generation');
    const result = await generateStandardBanner(
      {
        rankData,
        certificationsData,
        badgesData,
        superbadgesData,
        mvpData,
        stampsData,
        agentblazerData,
        communityData,
        sfdxHardisBadgeBundle,
      },
      options
    );
    timings.end('image_generation');
    timings.add('image_generation_breakdown', result.timings);

    const imageUrl = result.bannerUrl;
    const warnings = [...(result.warnings || []), ...getCommunityWarnings(failedQueries)];
    const imageHash = result.hash;

    // Collect info messages
    const infoMessages = getMaintenanceInfoMessages(certificationsData.certifications || []);

    // Calculate total timing
    const allTimings = timings.getAll();
    allTimings.total_ms = Date.now() - startTime;
    allTimings.other_ms =
      allTimings.total_ms -
      (allTimings.username_validation_ms || 0) -
      allTimings.graphql_queries_ms -
      allTimings.image_generation_ms;

    // Log timing breakdown
    console.log('[Banner] Full Timings:', JSON.stringify(allTimings, null, 2));
    console.log(
      `[Banner] Total: ${allTimings.total_ms}ms | GraphQL: ${allTimings.graphql_queries_ms}ms (${cacheSummary.cache_hits}/${cacheSummary.total_queries} cached) | Image: ${allTimings.image_generation_ms}ms | Other: ${allTimings.other_ms}ms`
    );

    // Update Supabase counter (non-blocking)
    const thb_data = {
      th_username: options.username,
      thb_processing_time: allTimings.total_ms,
      options,
      bannerHash: imageHash,
      certificationsData,
      badgesData,
      superbadgesData,
      rankData,
      profileData,
      mvpData,
      mvpUnavailable: failedQueries.includes('GET_MVP_STATUS'),
      stampsData,
      agentblazerData,
      communityData,
      timings: allTimings,
    };
    // waitUntil keeps the function alive after the response so the insert can finish.
    // The signed-in user (if any) is looked up there too, so auth never delays the banner
    waitUntil(
      getRequestUserIdWithoutRefresh(req)
        .then((userId) => SupabaseUtils.updateBannerCounter({ ...thb_data, userId }))
        .catch((error) => {
          console.error('Error updating banner counter:', error.message);
        })
    );

    // Send response
    return res.status(200).json({
      rankData,
      certificationsData,
      badgesData,
      superbadgesData,
      mvpData,
      stampsData,
      agentblazerData,
      communityData,
      sfdxHardisBadgesData,
      imageUrl,
      warnings,
      infoMessages,
      timings: allTimings,
    });
  } catch (error) {
    return handleBannerError(error, res, 'standard banner', { username: options?.username });
  }
}
