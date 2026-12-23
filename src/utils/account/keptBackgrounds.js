import { cache } from 'react';
import { createSupabaseServerClient } from '@/utils/auth/serverClient';
import { getProfile } from './profile';

const LIMIT = 2;
const STARRED_LIMIT = 5;

/** How many background images an account can keep: more for those who starred the repository on GitHub. */
export const keptBackgroundLimit = (hasStarred) => (hasStarred ? STARRED_LIMIT : LIMIT);

/**
 * The account's own background images, read with their session (RLS), once per request. `images` is null when they can't
 * be read. `version` changes when an image is replaced; its id does not, so saved setups keep pointing to it.
 * @returns {Promise<{ images: { id: string, version: number }[]|null, limit: number, githubLinked: boolean }>}
 */
export const getKeptBackgrounds = cache(async (userId) => {
  const supabase = await createSupabaseServerClient();
  const [profile, { data, error }] = await Promise.all([
    getProfile(userId),
    supabase.from('account_backgrounds').select('id, updated_at').eq('user_id', userId).order('created_at'),
  ]);
  if (error) console.error('[Account] Kept backgrounds read failed:', error.message);
  return {
    images: data?.map(({ id, updated_at }) => ({ id, version: Date.parse(updated_at) })) ?? null,
    limit: keptBackgroundLimit(profile?.hasStarred),
    githubLinked: Boolean(profile?.githubUsername),
  };
});
