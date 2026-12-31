const ATTEMPTS = 3;

/**
 * Changes some keys of the account's `preferences` and keeps the others; an undefined one is removed. `supabase` holds
 * the user's own session: RLS limits both calls to their row.
 * @returns {Promise<string|null>} what went wrong, null when saved
 */
export async function updatePreferences(supabase, userId, patch) {
  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    const { data: profile, error: readError } = await supabase
      .from('profiles')
      .select('preferences, updated_at')
      .eq('id', userId)
      .maybeSingle();
    if (readError || !profile) return readError?.message ?? 'no profile row';

    // Only if the row is still the one just read: a save made meanwhile would lose its keys
    const { data: saved, error: writeError } = await supabase
      .from('profiles')
      .update({ preferences: { ...profile.preferences, ...patch } })
      .eq('id', userId)
      .eq('updated_at', profile.updated_at)
      .select('id')
      .maybeSingle();
    if (writeError) return writeError.message;
    if (saved) return null;
  }
  return 'the row kept changing';
}
