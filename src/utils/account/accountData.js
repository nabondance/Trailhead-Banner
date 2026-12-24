import { cache } from 'react';
import { fetchUserData } from '@/banner/api/shared';
import { QUERY_MAP } from '@/banner/api/queryBuilder';
import { SERVER_ENV } from '@/utils/envUtils';
import { supabase as serviceClient } from '@/utils/supabaseUtils';
import { countCertifications, countSuperbadges, currentAgentblazer } from './trailheadFigures';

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
export const getLastOwnBanner = cache(async (userId, thUserId) => {
  if (!serviceClient || !thUserId) return null;
  const { data, error } = await serviceClient
    .from('banners')
    .select('created_at, th_certif, th_nb_sb, th_nb_badge, th_nb_points, th_rank, thb_options')
    .eq('user_id', userId)
    .eq('th_user_id', thUserId)
    .eq('source_env', SERVER_ENV)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) console.error('[Account] Last banner failed:', error.message);
  return data ?? null;
});

const toQuery = (name, username) => {
  const { query, url, buildVariables } = QUERY_MAP[name];
  return { name, query, url, variables: buildVariables(username, {}) };
};

/**
 * The Trailhead answers behind the account overview, through the banner's Redis cache and once per request. The company
 * query has everything in one request, except the rank logo.
 */
export const getTrailheadAnswers = cache(async (username) => {
  const queries = [toQuery('GET_COMPANY_PROFILE', username), toQuery('GET_TRAILBLAZER_RANK', username)];
  return (await fetchUserData(queries, username)).responseMap;
});

/**
 * What the account shows of a Trailhead profile.
 * @returns {Promise<{ state: 'ok' | 'private' | 'missing' | 'unavailable' }>} with the figures when `ok`
 */
export async function getTrailheadSnapshot(username) {
  let profile;
  let rank;
  try {
    const answers = await getTrailheadAnswers(username);
    const body = answers.GET_COMPANY_PROFILE?.data;
    if (body?.errors?.some((e) => e?.extensions?.code === 'NOT_FOUND')) return { state: 'missing' };
    profile = body?.data?.profile;
    rank = answers.GET_TRAILBLAZER_RANK?.data?.data?.profile?.trailheadStats?.rank;
  } catch (error) {
    console.error('[Account] Trailhead profile failed:', error.message);
    return { state: 'unavailable' };
  }
  if (profile?.__typename === 'PrivateProfile') return { state: 'private' };
  if (!profile?.trailheadStats) return { state: 'unavailable' };

  const agentblazer = currentAgentblazer(profile.trailheadStats.learnerStatusLevels);
  return {
    state: 'ok',
    rank: { title: profile.trailheadStats.rank?.title ?? null, imageUrl: rank?.imageUrl ?? null },
    agentblazer: agentblazer ? `Agentblazer ${agentblazer}` : null,
    badges: profile.trailheadStats.earnedBadgesCount ?? 0,
    superbadges: countSuperbadges(profile.earnedAwards?.edges) ?? 0,
    certifications: countCertifications(profile.credential?.certifications ?? []),
  };
}
