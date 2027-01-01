import { buildRewindQueries, QUERY_MAP } from '../../../banner/api/queryBuilder';
import { fetchUserData, handleBannerError } from '../../../banner/api/shared';
import { validateUsername } from '../../../banner/api/validators';
import {
  filterDataByYear,
  getCombinedAchievements,
  getAgentblazerRankForYear,
  getMonthlyBreakdown,
  getMostActiveMonth,
  parseTrailheadDate,
} from '../../../utils/rewindUtils';
import { waitUntil } from '@vercel/functions';
import { enforceRateLimit } from '../../../utils/rateLimit';
import SupabaseUtils from '../../../utils/supabaseUtils';
import { certFamilies } from '../../../banner/procedural/data.js';
import { getCertificationFileName, getImage } from '../../../utils/cacheUtils';
import { blobExists } from '../../../utils/blobUtils';
import { getStampFileName } from '../../../utils/stampUtils';
import { REWIND_LINK_USERNAME } from '../../../utils/usernameValidation';
import { ARTWORK_CONTENT_TYPES, RANK_NAME_PATTERN } from '../../../utils/snowglobeArtwork';
import { getImageInfo } from '../../../utils/imageSafety';
import { REWIND_YEAR as year, isRewindOpen } from '../../../utils/rewindPeriod';

const MAX_ITEMS = 24;
const SAVE_AGAIN_AFTER_MINUTES = 10;
// All the artwork together gets this long: validation and the queries can already take most of the function's 30 s, and
// a slow Blob store would otherwise hold the globe until the function is killed
const ARTWORK_DEADLINE_MS = 8000;

/* Progress (0..1) from the current Trailhead rank toward the next one. A rank
   needs both its points and its badges, so progress is the lesser of the two.
   null when there is no next rank (All Star Ranger). */
function rankProgress(stats) {
  const current = stats.rank;
  const next = stats.nextRank;
  if (!next) return null;
  const part = (earned, from, to) => {
    if (!Number.isFinite(earned) || !Number.isFinite(to) || to <= (from || 0)) return 1;
    return Math.min(Math.max((earned - (from || 0)) / (to - (from || 0)), 0), 1);
  };
  return Math.min(
    part(stats.earnedPointsSum, current?.requiredPointsSum, next.requiredPointsSum),
    part(stats.earnedBadgesCount, current?.requiredBadgesCount, next.requiredBadgesCount)
  );
}

/* Puts a certification or stamp logo in the Blob cache (from the URL Trailhead
   gave us, so it can be trusted) and returns the read-only proxy path the
   browser loads it from. Without a path the item is left out of the globe;
   `permanent` then says whether trying again later could bring it back. */
async function cachedArtworkPath(logoUrl, folder, signal) {
  let file;
  try {
    file = folder === 'certifications' ? getCertificationFileName(logoUrl) : getStampFileName(logoUrl);
  } catch {
    console.error(`[Snowglobe] Artwork URL can't be read: ${logoUrl}`);
    return { path: null, permanent: true };
  }
  try {
    // the globe needs the cached copy itself, so it waits for the write as long as its own deadline allows
    const { buffer, cacheHit } = await getImage(logoUrl, folder, { signal, cacheWriteWaitMs: ARTWORK_DEADLINE_MS });
    // the proxy serves raster images only (an SVG logo would 404 there)
    if (!ARTWORK_CONTENT_TYPES[getImageInfo(Buffer.from(buffer))?.format]) {
      console.error(`[Snowglobe] Artwork is not a raster image: ${logoUrl}`);
      return { path: null, permanent: true };
    }
    // a fresh download is saved to the cache best-effort: make sure it
    // landed, or the proxy path would 404 and the item silently go missing
    if (!cacheHit && !(await blobExists(file, folder))) {
      throw new Error('artwork downloaded but not cached');
    }
    return { path: `/api/snowglobe/image-proxy?folder=${folder}&file=${encodeURIComponent(file)}` };
  } catch (error) {
    console.error(`[Snowglobe] Artwork unavailable for ${logoUrl}:`, error.message);
    return { path: null, permanent: error.permanent === true };
  }
}

/**
 * Lightweight data endpoint for the snow globe: returns the year's
 * certifications + stamps and the current rank, without any image generation.
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', message: 'Only POST requests are supported' });
  }

  // the page closes outside the Rewind period, and so does building: no new
  // 2026 globe can be saved with next year's rank and stats
  if (!isRewindOpen()) {
    return res
      .status(403)
      .json({ error: 'Rewind closed', message: 'Trailhead Rewind is open in December and January.' });
  }

  if (!(await enforceRateLimit(req, res, 'snowglobe'))) return;

  const { username: rawUsername } = req.body || {};

  if (typeof rawUsername !== 'string' || !rawUsername.trim()) {
    return res.status(400).json({ error: 'Username is required', validationError: true });
  }
  // lowercase, like the form sends it: the personal link looks globes up by it
  const username = rawUsername.trim().toLowerCase();
  if (!REWIND_LINK_USERNAME.test(username)) {
    return res.status(400).json({
      error: 'Trailhead usernames only use letters, numbers, dots, dashes and underscores.',
      validationError: true,
    });
  }

  const usernameValidation = await validateUsername(username);
  if (usernameValidation.unavailable) {
    return res.status(503).json({ error: 'Trailhead is temporarily unavailable' });
  }
  if (!usernameValidation.valid) {
    return res
      .status(400)
      .json({ error: usernameValidation.message, state: usernameValidation.state, validationError: true });
  }

  const startedAt = Date.now();
  try {
    const mvp = QUERY_MAP.GET_MVP_STATUS;
    const superbadges = QUERY_MAP.GET_TRAILHEAD_BADGES_SUPERBADGE;
    const queries = [
      ...buildRewindQueries(username),
      // superbadge count (one big snowflake each); optional: without it the
      // globe just has no big flakes
      {
        name: 'GET_TRAILHEAD_BADGES_SUPERBADGE',
        query: superbadges.query,
        variables: superbadges.buildVariables(username, { count: 1 }), // only the count is read
        url: superbadges.url,
        optional: true,
      },
      // optional: the community API is read-only since Oct 30, 2026 and may go
      // away; if it fails the globe just has no MVP ribbon
      {
        name: 'GET_MVP_STATUS',
        query: mvp.query,
        variables: mvp.buildVariables(username, {}),
        url: mvp.url,
        optional: true,
      },
    ];
    // Rejects when Trailhead answers a required query with only an error inside
    // (rate limit, service unavailable): that is not "nothing earned", and
    // nothing is built rather than an empty, quiet-year globe saved to the
    // personal link
    const { responseMap, failedQueries } = await fetchUserData(queries, username);

    const rankData = responseMap.GET_TRAILBLAZER_RANK.data?.data?.profile?.trailheadStats || {};
    const certificationsData = responseMap.GET_USER_CERTIFICATIONS?.data?.data?.profile?.credential || {};
    const stampsData = responseMap.GET_STAMPS?.data?.data?.earnedStamps || {};
    const stampsUnavailable = failedQueries.includes('GET_STAMPS');

    const yearlyData = filterDataByYear({ certificationsData, stampsData }, year);

    // Years on Trailhead set how many growth rings the wooden base shows.
    // Public profiles expose no join date, so use the earliest dated
    // achievement: any certification (expired ones included) or stamp.
    const achievementYears = [
      ...(certificationsData.certifications || []).map((cert) => cert.dateCompleted),
      ...(stampsData.edges || []).map((edge) => edge.node?.eventDate),
    ]
      .map((date) => parseTrailheadDate(date).getUTCFullYear())
      .filter((y) => Number.isFinite(y) && y >= 2010 && y <= year);
    // unknown without the stamps: an earlier one may be missing
    const firstAchievementYear = achievementYears.length && !stampsUnavailable ? Math.min(...achievementYears) : null;
    // items Trailhead gives no logo for are left out
    const items = getCombinedAchievements(yearlyData)
      .filter((a) => a.logoUrl)
      .slice(0, MAX_ITEMS);
    // past the deadline the globe goes out without the items still loading, and isn't saved (see `complete`)
    const deadline = AbortSignal.timeout(ARTWORK_DEADLINE_MS);
    const timedOut = new Promise((resolve) => {
      deadline.addEventListener('abort', () => resolve({ path: null, permanent: false }), { once: true });
    });
    const artwork = await Promise.all(
      items.map((a) => Promise.race([cachedArtworkPath(a.logoUrl, a.folder, deadline), timedOut]))
    );
    const achievements = items
      .map((a, i) => ({ type: a.type, name: a.name, logoUrl: artwork[i].path }))
      .filter((a) => a.logoUrl);
    // Shown either way, but saved only when complete: a logo, the stamps or the
    // superbadge count that failed to load (Trailhead or the cache briefly down)
    // would otherwise stay missing on the personal link. A logo that can never load
    // (gone, not a raster image) doesn't block the save: it is just left out
    const complete =
      artwork.every((a) => a.path || a.permanent) &&
      !failedQueries.includes('GET_TRAILHEAD_BADGES_SUPERBADGE') &&
      !stampsUnavailable;

    // Agentblazer rank earned that year tumbles with the rest — artwork comes
    // from the repo (the API's imageUrl is an HTML page, not an image)
    const agentblazerData = responseMap.GET_AGENTBLAZER_RANK?.data?.data?.profile?.trailheadStats || {};
    const agentblazer = getAgentblazerRankForYear(agentblazerData.learnerStatusLevels, year);
    if (agentblazer?.title) {
      achievements.unshift({
        type: 'agentblazer',
        name: `Agentblazer ${agentblazer.title}`,
        logoUrl: `/api/snowglobe/local-image?type=Agentblazer&name=${encodeURIComponent(agentblazer.title)}.png&year=${year}`,
      });
    }

    // Rank artwork: repo-stored high-res PNG, filename derived from the API
    // imageUrl the same way rankLogo.js does. No remote fallback: the globe
    // only loads same-origin artwork
    const rankFileName = rankData.rank?.imageUrl?.split('/').pop();
    const rankLogoUrl =
      rankFileName && RANK_NAME_PATTERN.test(rankFileName)
        ? `/api/snowglobe/local-image?type=Rank&name=${encodeURIComponent(rankFileName)}`
        : null;
    if (rankFileName && !rankLogoUrl) console.error('[Snowglobe] No local rank artwork for', rankFileName);

    const globe = {
      username,
      year,
      rank: {
        title: rankData.rank?.title || null,
        logoUrl: rankLogoUrl,
      },
      achievements,
      firstAchievementYear,
      // snow depth: progress toward the next rank (All Star Ranger = full)
      rankProgress: rankProgress(rankData),
      nextRankTitle: rankData.nextRank?.title || null,
      topRank: !!rankData.rank && !rankData.nextRank,
      // engraved plaque on the foot of the base (all-time)
      stats: {
        badges: rankData.earnedBadgesCount ?? null,
        points: rankData.earnedPointsSum ?? null,
        trails: rankData.completedTrailCount ?? null,
        // not on the plaque: one big falling snowflake per superbadge
        superbadges:
          responseMap.GET_TRAILHEAD_BADGES_SUPERBADGE?.data?.data?.profile?.trailheadStats?.superbadgeCount ?? null,
      },
      // night sky constellations: active certifications grouped by product
      // (all-time, expired and retired left out), each in its family color
      certFamilies: certFamilies(certificationsData.certifications ?? []),
      // MVP ribbon around the base
      isMvp: responseMap.GET_MVP_STATUS?.data?.data?.profileData?.isMvp === true,
      // aurora: achievements per month of the Rewind year (Jan..Dec)
      activity: {
        certifications: getMonthlyBreakdown(yearlyData.certifications, 'dateCompleted'),
        stamps: getMonthlyBreakdown(yearlyData.stamps, 'eventDate'),
      },
      // snow kind: the Agentblazer rank earned in the Rewind year
      agentblazerTitle: agentblazer?.title || null,
      totals: {
        certifications: yearlyData.certifications.length,
        // null = could not be loaded, unlike 0
        stamps: stampsUnavailable ? null : yearlyData.stamps.length,
      },
    };

    // Each globe counts as one 2026 Rewind and is saved for the personal link,
    // at most once per user per 10 minutes: a quick rebuild, or the link
    // opened before the first save finished, is not counted again
    // (non-blocking: waitUntil keeps the function alive after the response so
    // the insert can finish)
    const recordGlobe = async () => {
      if (!complete) return;
      if (await SupabaseUtils.hasRecentSnowglobe(username, year, SAVE_AGAIN_AFTER_MINUTES)) return;
      await SupabaseUtils.recordSnowglobeRewind({
        th_username: username,
        year,
        processing_time_ms: Date.now() - startedAt,
        rank_title: rankData.rank?.title || null,
        points: rankData.earnedPointsSum,
        badges: rankData.earnedBadgesCount,
        trails: rankData.completedTrailCount,
        yearly_stamps: yearlyData.stamps,
        yearly_certifications: yearlyData.certifications,
        monthly_certifications: globe.activity.certifications,
        monthly_stamps: globe.activity.stamps,
        most_active_month: getMostActiveMonth(yearlyData.certifications),
        yearly_stamps_count: yearlyData.stamps.length,
        yearly_certifications_count: yearlyData.certifications.length,
        achievements: achievements.map(({ type, name }) => ({ type, name: name || null })),
        agentblazer: agentblazer || null,
        globe,
      });
    };
    waitUntil(
      recordGlobe().catch((error) => {
        console.error('Error recording snow globe rewind:', error.message);
      })
    );

    return res.status(200).json(globe);
  } catch (error) {
    return handleBannerError(error, res, 'snowglobe-data', { username, year });
  }
}
