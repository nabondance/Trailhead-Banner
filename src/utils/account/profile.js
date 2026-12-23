import { cache } from 'react';
import { getCurrentUser } from '@/utils/auth/currentUser';
import { createSupabaseServerClient } from '@/utils/auth/serverClient';
import { readSetup } from '@/utils/bannerSetup';
import { knownFavorites } from './favorites';

/**
 * The signed-in user's `profiles` row, read with their session (RLS), once per request. Null when it can't be read.
 * @returns {Promise<{ username: string|null, thUserId: string|null, setup: Object|null, favorites: string[] }|null>}
 */
export const getProfile = cache(async (userId) => {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('profiles')
    .select('trailhead_username, th_user_id, preferences, favorites')
    .eq('id', userId)
    .maybeSingle();
  if (error || !data) {
    console.error('[Account] Profile read failed:', error?.message ?? 'no profile row');
    return null;
  }
  return {
    username: data.trailhead_username ?? null,
    thUserId: data.th_user_id ?? null,
    setup: data.preferences?.setup ? readSetup(data.preferences.setup) : null,
    favorites: knownFavorites(data.favorites),
  };
});

/** The signed-in visitor's profile, null when signed out or unavailable. */
export async function getCurrentProfile() {
  const user = await getCurrentUser();
  return user ? getProfile(user.id) : null;
}
