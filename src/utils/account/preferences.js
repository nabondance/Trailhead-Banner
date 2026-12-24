/**
 * Changes some keys of the account's `preferences` and keeps the others; an undefined one is removed. `supabase` holds
 * the user's own session: RLS limits both calls to their row.
 * @returns {Promise<string|null>} what went wrong, null when saved
 */
export async function updatePreferences(supabase, userId, patch) {
  const { data: profile, error: readError } = await supabase
    .from('profiles')
    .select('preferences')
    .eq('id', userId)
    .maybeSingle();
  if (readError || !profile) return readError?.message ?? 'no profile row';

  const { data: saved, error: writeError } = await supabase
    .from('profiles')
    .update({ preferences: { ...profile.preferences, ...patch } })
    .eq('id', userId)
    .select('id')
    .maybeSingle();
  return writeError || !saved ? (writeError?.message ?? 'no row updated') : null;
}
