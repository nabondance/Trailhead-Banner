import { buildStandardQueries } from '@/banner/api/queryBuilder';
import { getCurrentUser } from '@/utils/auth/currentUser';
import { createSupabaseServerClient } from '@/utils/auth/serverClient';
import { repeatRequest } from '@/utils/bannerSetup';
import RedisCacheUtils from '@/utils/redisCacheUtils';
import { getLastOwnBanner, getTrailheadAnswers } from './accountData';
import { hasNews, newsSince, readNews } from './bannerNews';
import { getKeptBackgrounds } from './keptBackgrounds';
import { getProfile } from './profile';
import { countSuperbadges } from './trailheadFigures';

// A slow Trailhead must not keep the home page loading
const HOME_NOTICE_MS = 5000;

const COMPARED = ['GET_TRAILBLAZER_RANK', 'GET_USER_CERTIFICATIONS', 'GET_TRAILHEAD_BADGES_SUPERBADGE'];

/** The cached Trailhead answers that making this banner again would use, by query name. Never asks Trailhead. */
async function cachedAnswers(banner, username) {
  const queries = buildStandardQueries(username, banner.thb_options ?? {}).filter(({ name }) =>
    COMPARED.includes(name)
  );
  const answers = await Promise.all(
    queries.map(async ({ name, query, variables }) => {
      const key = RedisCacheUtils.generateCacheKey(username, query, variables);
      return [name, await RedisCacheUtils.getSlidingCachedQuery(key)];
    })
  );
  return Object.fromEntries(answers.filter(([, answer]) => answer));
}

function readFigures(answers) {
  const [rank, certifications, superbadges] = COMPARED.map((name) => answers[name]?.data?.data?.profile);
  const stats = rank?.trailheadStats;
  return {
    certifications: certifications?.credential?.certifications,
    superbadges: countSuperbadges(superbadges?.earnedAwards?.edges),
    stats: stats && { rank: stats.rank?.title, points: stats.earnedPointsSum, badges: stats.earnedBadgesCount },
  };
}

async function getDismissed(userId) {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from('profiles').select('preferences').eq('id', userId).maybeSingle();
  if (error) console.error('[Account] Dismissed notice read failed:', error.message);
  return data?.preferences?.dismissedNotice;
}

async function noticeOf(userId, banner, answers) {
  const news = newsSince(banner, readFigures(answers));
  if (!hasNews(news)) return null;
  const dismissed = await getDismissed(userId);
  if (dismissed?.banner === banner.created_at && !hasNews(news, readNews(dismissed.seen))) return null;
  return { banner: banner.created_at, news };
}

/**
 * What changed on the claimed profile since its last banner, null when there is nothing to say. It never throws.
 *
 * The account page and the banner have their own cache entries, up to 30 minutes apart. What a new banner would read
 * from the cache comes first here: otherwise the notice could announce a change that the regenerated banner still
 * misses, and stay. Without such an entry the banner asks Trailhead again, so it has at least what this page has.
 * @returns {Promise<{ banner: string, news: import('./bannerNews').News }|null>}
 */
export async function getAccountNotice(userId, { username, thUserId }) {
  try {
    const banner = await getLastOwnBanner(userId, thUserId);
    if (!banner) return null;
    const [{ GET_COMPANY_PROFILE: page, GET_TRAILBLAZER_RANK }, cached] = await Promise.all([
      getTrailheadAnswers(username),
      cachedAnswers(banner, username),
    ]);
    return await noticeOf(userId, banner, {
      GET_TRAILBLAZER_RANK,
      GET_USER_CERTIFICATIONS: page,
      GET_TRAILHEAD_BADGES_SUPERBADGE: page,
      ...cached,
    });
  } catch (error) {
    console.error('[Account] Out of date notice failed:', error.message);
    return null;
  }
}

async function readHomeNotice(warmed) {
  const user = await getCurrentUser();
  const profile = user && (await getProfile(user.id));
  const banner = profile?.username && (await getLastOwnBanner(user.id, profile.thUserId));
  if (!banner) return null;
  const answers = (await warmed) ?? {};
  // A figure the saved setup doesn't need may be in the cache all the same
  const notice = await noticeOf(user.id, banner, { ...(await cachedAnswers(banner, profile.username)), ...answers });
  if (!notice) return null;
  const kept = await getKeptBackgrounds(user.id);
  return { ...notice, request: repeatRequest(banner, profile.username, kept?.images) };
}

/**
 * Same for the home page, from the answers of warmBannerData() (`warmed`, a promise) and the cache only. `request` makes
 * the last banner again, null when that is not possible (see repeatRequest).
 */
export async function getHomeNotice(warmed) {
  let timer;
  const late = new Promise((resolve) => {
    timer = setTimeout(resolve, HOME_NOTICE_MS, null);
  });
  try {
    return await Promise.race([readHomeNotice(warmed), late]);
  } catch (error) {
    console.error('[Account] Out of date notice failed:', error.message);
    return null;
  } finally {
    clearTimeout(timer);
  }
}
