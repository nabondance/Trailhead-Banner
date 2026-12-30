import { cache } from 'react';
import { getCurrentUser } from '@/utils/auth/currentUser';
import { createSupabaseServerClient } from '@/utils/auth/serverClient';
import { readSetup } from '@/utils/bannerSetup';
import { knownFavorites } from './favorites';
import { readSponsor } from './githubSponsor';

/**
 * The signed-in user's `profiles` row, read with their session (RLS), once per request. Null when it can't be read.
 * @returns {Promise<{ username: string|null, thUserId: string|null, verified: boolean, setup: Object|null,
 *   dismissedNotice: { banner: string, seen: Object }|null, favorites: string[], githubUsername: string|null,
 *   hasStarred: boolean, starCheckedAt: string|null, sponsor: { monthly: number|null, oneTime: number|null }|null,
 *   sponsorCheckedAt: string|null }|null>}
 */
export const getProfile = cache(async (userId) => {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('profiles')
    .select(
      'trailhead_username, th_user_id, th_verified_at, preferences, favorites, github_username, has_starred, star_checked_at, sponsor_monthly, sponsor_one_time, sponsor_checked_at'
    )
    .eq('id', userId)
    .maybeSingle();
  if (error || !data) {
    console.error('[Account] Profile read failed:', error?.message ?? 'no profile row');
    return null;
  }
  return {
    username: data.trailhead_username ?? null,
    thUserId: data.th_user_id ?? null,
    verified: Boolean(data.th_verified_at),
    setup: data.preferences?.setup ? readSetup(data.preferences.setup) : null,
    dismissedNotice: data.preferences?.dismissedNotice ?? null,
    favorites: knownFavorites(data.favorites),
    githubUsername: data.github_username ?? null,
    // The star and the sponsorship belong to the linked GitHub account
    hasStarred: Boolean(data.github_username && data.has_starred),
    starCheckedAt: data.star_checked_at ?? null,
    sponsor: data.github_username ? readSponsor(data) : null,
    sponsorCheckedAt: data.sponsor_checked_at ?? null,
  };
});

/** The signed-in visitor's profile, null when signed out or unavailable. */
export async function getCurrentProfile() {
  const user = await getCurrentUser();
  return user ? getProfile(user.id) : null;
}

/** Something of that profile for a prerendered page: a promise to pass to a client component, which never rejects. */
export const getLateProfile = (pick) =>
  getCurrentProfile().then(
    (profile) => profile && pick(profile),
    () => null
  );
