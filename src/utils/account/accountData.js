import { cache } from 'react';
import { fetchUserData } from '@/banner/api/shared';
import { QUERY_MAP } from '@/banner/api/queryBuilder';
import { createSupabaseServerClient } from '@/utils/auth/serverClient';
import { getHighestAgentblazerRankPerYear } from '@/utils/dataUtils';
import { SERVER_ENV } from '@/utils/envUtils';
import { supabase as serviceClient } from '@/utils/supabaseUtils';

/** The claimed Trailhead username and ID, read as the signed-in user (RLS). Null when it can't be read. */
export const getProfile = cache(async (userId) => {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('profiles')
    .select('trailhead_username, th_user_id')
    .eq('id', userId)
    .maybeSingle();
  if (error) {
    console.error('[Account] Profile read failed:', error.message);
    return null;
  }
  return { username: data?.trailhead_username ?? null, thUserId: data?.th_user_id ?? null };
});

/**
 * Banners made while signed in: how many, and when (the latest 1,000, newest first).
 * Service role, since the browser roles can't read `banners`: always filter on the session's user ID.
 * @returns {Promise<{ total: number, dates: string[] } | null>} null when unavailable
 */
export async function getBannerHistory(userId) {
  if (!serviceClient) return null;
  const { data, count, error } = await serviceClient
    .from('banners')
    .select('created_at', { count: 'exact' })
    .eq('user_id', userId)
    .eq('source_env', SERVER_ENV)
    .order('created_at', { ascending: false })
    .limit(1000);
  if (error) {
    console.error('[Account] Banner history failed:', error.message);
    return null;
  }
  return { total: count ?? data.length, dates: data.map((row) => row.created_at) };
}

// People also make banners for colleagues: only a banner of the claimed profile says what is new on it
async function getLastOwnBanner(userId, thUserId) {
  if (!serviceClient || !thUserId) return null;
  const { data, error } = await serviceClient
    .from('banners')
    .select('created_at, th_certif')
    .eq('user_id', userId)
    .eq('th_user_id', thUserId)
    .eq('source_env', SERVER_ENV)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) console.error('[Account] Last banner failed:', error.message);
  return data ?? null;
}

/** Certifications earned since a banner was made. Trailhead dates have no time, so its own day counts too. */
export function certificationsSince(certifications, banner) {
  if (!banner) return [];
  const day = banner.created_at.slice(0, 10);
  const shown = new Set((banner.th_certif ?? []).map(({ title }) => title));
  return certifications.filter(
    ({ title, dateCompleted, status }) => dateCompleted?.slice(0, 10) >= day && !status?.expired && !shown.has(title)
  );
}

const toQuery = (name, username) => {
  const { query, url, buildVariables } = QUERY_MAP[name];
  return { name, query, url, variables: buildVariables(username, {}) };
};

/**
 * What the account shows of a Trailhead profile, through the banner's Redis cache.
 * @returns {Promise<{ state: 'ok' | 'private' | 'missing' | 'unavailable' }>} with the figures when `ok`
 */
export async function getTrailheadSnapshot({ userId, username, thUserId }) {
  let profile;
  let rank;
  let banner;
  try {
    // The company query has everything in one request, except the rank logo
    const [{ responseMap }, lastBanner] = await Promise.all([
      fetchUserData([toQuery('GET_COMPANY_PROFILE', username), toQuery('GET_TRAILBLAZER_RANK', username)], username),
      getLastOwnBanner(userId, thUserId),
    ]);
    const body = responseMap.GET_COMPANY_PROFILE?.data;
    if (body?.errors?.some((e) => e?.extensions?.code === 'NOT_FOUND')) return { state: 'missing' };
    profile = body?.data?.profile;
    rank = responseMap.GET_TRAILBLAZER_RANK?.data?.data?.profile?.trailheadStats?.rank;
    banner = lastBanner;
  } catch (error) {
    console.error('[Account] Trailhead profile failed:', error.message);
    return { state: 'unavailable' };
  }
  if (profile?.__typename === 'PrivateProfile') return { state: 'private' };
  if (!profile?.trailheadStats) return { state: 'unavailable' };

  const certifications = profile.credential?.certifications ?? [];
  const agentblazerRanks = getHighestAgentblazerRankPerYear(profile.trailheadStats.learnerStatusLevels ?? []);
  const agentblazer = agentblazerRanks.find((level) => level.active) ?? agentblazerRanks[0];
  return {
    state: 'ok',
    rank: { title: profile.trailheadStats.rank?.title ?? null, imageUrl: rank?.imageUrl ?? null },
    agentblazer: agentblazer ? `Agentblazer ${agentblazer.title}` : null,
    badges: profile.trailheadStats.earnedBadgesCount ?? 0,
    superbadges: profile.earnedAwards?.edges?.length ?? 0,
    certifications: certifications.filter(({ status }) => !status?.expired).length,
    newCertifications: certificationsSince(certifications, banner).map(({ title }) => title),
  };
}
