import { createSupabaseServerClient } from '@/utils/auth/serverClient';

// The most rows the database API returns at once: years of banners
const MAX_DAYS = 1000;

/**
 * The daily figures of the claimed profile (see recordProgress), oldest first, read with the user's session (RLS). A
 * figure is null on the days no banner loaded it.
 * @returns {Promise<Object[]|null>} null when they can't be read
 */
export async function getProgress(userId, thUserId) {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('progress_snapshots')
    .select('taken_on, badges, superbadges, certifications, rank')
    .eq('user_id', userId)
    .eq('th_user_id', thUserId)
    .order('taken_on', { ascending: false })
    .limit(MAX_DAYS);
  if (error) {
    console.error('[Account] Progress read failed:', error.message);
    return null;
  }
  return data.reverse();
}
