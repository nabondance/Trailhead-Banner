const ATTEMPTS = 3;

/**
 * Changes one column of the account's `profiles` row from its current value. `supabase` holds the user's own session: RLS
 * limits both calls to their row.
 * @param {(value: any) => any} change - may run again when the row changed meanwhile
 * @returns {Promise<{ value?: any, problem?: string }>} the value saved, or what went wrong
 */
export async function updateOwnProfile(supabase, userId, column, change) {
  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    const { data: profile, error: readError } = await supabase
      .from('profiles')
      .select(`${column}, updated_at`)
      .eq('id', userId)
      .maybeSingle();
    if (readError || !profile) return { problem: readError?.message ?? 'no profile row' };

    const value = change(profile[column]);
    // Only if the row is still the one just read: a save made meanwhile would be lost
    const { data: saved, error: writeError } = await supabase
      .from('profiles')
      .update({ [column]: value })
      .eq('id', userId)
      .eq('updated_at', profile.updated_at)
      .select('id')
      .maybeSingle();
    if (writeError) return { problem: writeError.message };
    if (saved) return { value };
  }
  return { problem: 'the row kept changing' };
}
