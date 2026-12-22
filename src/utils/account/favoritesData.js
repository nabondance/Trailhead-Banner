import { getCurrentUser } from '@/utils/auth/currentUser';
import { createSupabaseServerClient } from '@/utils/auth/serverClient';
import { readFavorites } from './favorites';

/**
 * The signed-in user's favorite backgrounds, newest first.
 * @returns {Promise<string[]|null>} `src` values of banners.json; null when signed out or unavailable
 */
export async function getFavorites() {
  const user = await getCurrentUser();
  if (!user) return null;
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from('profiles').select('preferences').eq('id', user.id).maybeSingle();
  if (error || !data) {
    console.error('[Account] Favorites failed:', error?.message ?? 'no profile row');
    return null;
  }
  return readFavorites(data.preferences);
}
