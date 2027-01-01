import { generateStandardBanner } from '../renderers/standardBanner';
import { fetchSfdxHardisBadgeBundle } from '../../utils/sfdxHardisBadgeUtils';
import { buildStandardQueries } from './queryBuilder';
import { fetchUserData, getStampsWarnings } from './shared';
import { validateUsername } from './validators';
import '../../utils/fonts.js'; // Register fonts with @napi-rs/canvas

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

/**
 * Reads the Trailhead data the options need (cached) and draws the banner. Nothing is logged here.
 *
 * @param {Object} options - Request body of the banner API, `username` included
 * @param {Object} context
 * @param {import('../../utils/timerUtils').Timer} context.timings
 * @param {boolean} [context.preview] - Half-size image, for the live preview
 * @param {string|null} [context.unmarkedFor] - The only Trailhead user ID whose banner goes without the watermark (see
 *   readWatermarkAccess), null for none
 * @returns {Promise<Object>} `{ invalid, unavailable }` when the username can't be used (`invalid`: the message,
 *   `unavailable`: Trailhead gave no verdict), else the banner and its data
 */
export async function drawStandardBanner(options, { timings, preview = false, unmarkedFor = null }) {
  // Username validation
  timings.start('username_validation');
  const validation = await validateUsername(options.username);
  timings.end('username_validation');

  if (!validation.valid) {
    return { invalid: validation.message, unavailable: validation.unavailable === true };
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
  timings.set('graphql_queries_ms', totalTime);
  timings.set('graphql_breakdown', timingBreakdown);
  timings.set('cache_summary', cacheSummary);
  timings.set('sfdx_hardis_badge_ms', sfdxHardisBadgeBundle?.elapsedMs);
  timings.set('sfdx_hardis_badge_timed_out', sfdxHardisBadgeBundle?.timedOut || false);

  // Extract data from GraphQL responses (with fallbacks for queries that weren't executed)
  const rankData = responseMap.GET_TRAILBLAZER_RANK?.data?.data?.profile?.trailheadStats || {};
  // Profile-level scalars live on `profile` itself (siblings of trailheadStats) — stored for analytics
  // The validation knows the profile's ID even when the options don't need the rank query
  const profileData = {
    id: validation.thUserId,
    ...responseMap.GET_TRAILBLAZER_RANK?.data?.data?.profile,
  };
  const certificationsData = responseMap.GET_USER_CERTIFICATIONS?.data?.data?.profile?.credential || {};
  // The badges query is only made for procedural backgrounds: without it, the badge counter takes its count from the
  // rank answer, which holds the same trailheadStats.earnedBadgesCount
  const badgesData = responseMap.GET_TRAILHEAD_BADGES?.data?.data?.profile || { trailheadStats: rankData };
  const superbadgesData = responseMap.GET_TRAILHEAD_BADGES_SUPERBADGE?.data?.data?.profile || {};
  const mvpData = responseMap.GET_MVP_STATUS?.data?.data?.profileData || {};
  const stampsData = responseMap.GET_STAMPS?.data?.data?.earnedStamps || {};
  const agentblazerData = responseMap.GET_AGENTBLAZER_RANK?.data?.data?.profile?.trailheadStats || {};
  const communityData = responseMap.GET_COMMUNITY_STATS?.data?.data?.profileData || {};

  // Generate banner (call renderer directly)
  // Each answer has its own cache: after a username changed hands, they can be about two people
  const drawnIds = [validation.thUserId, profileData.id, responseMap.GET_USER_CERTIFICATIONS?.data?.data?.profile?.id];
  const watermark = !unmarkedFor || drawnIds.some((id) => id && id !== unmarkedFor);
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
    options,
    { preview, watermark }
  );
  timings.end('image_generation');
  timings.set('image_generation_breakdown', result.timings);

  return {
    imageUrl: result.bannerUrl,
    imageHash: result.hash,
    certificationsCoveredOn: result.certificationsCoveredOn,
    warnings: [...(result.warnings || []), ...getCommunityWarnings(failedQueries), ...getStampsWarnings(failedQueries)],
    watermark,
    failedQueries,
    cacheSummary,
    rankData,
    profileData,
    certificationsData,
    badgesData,
    superbadgesData,
    mvpData,
    stampsData,
    agentblazerData,
    communityData,
    sfdxHardisBadgesData,
  };
}
