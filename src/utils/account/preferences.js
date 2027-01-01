import { updateOwnProfile } from './updateOwnProfile';

/**
 * Changes some keys of the account's `preferences` and keeps the others; an undefined one is removed.
 * @returns {Promise<string|null>} what went wrong, null when saved
 */
export async function updatePreferences(supabase, userId, patch) {
  const { problem } = await updateOwnProfile(supabase, userId, 'preferences', (kept) => ({ ...kept, ...patch }));
  return problem ?? null;
}
