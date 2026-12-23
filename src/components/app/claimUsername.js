/**
 * Saves a Trailhead username in the account. `error`: no verdict on the username (Trailhead down, too many tries,
 * signed out, no network).
 */
export async function claimUsername(username) {
  try {
    const response = await fetch('/api/account/trailhead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username }),
    });
    const body = await response.json();
    if (response.ok) return { state: 'ok', username: body.profile.trailhead_username };
    if (response.status === 401) return { state: 'error', message: 'Your session has ended. Sign in again.' };
    if (response.status === 429) return { state: 'error', message: body.message };
    if (response.status >= 500) {
      // The API answers "Internal server error" when Trailhead times out
      const timedOut = body.error === 'Internal server error';
      return {
        state: 'error',
        message: timedOut ? "Trailhead isn't answering right now. Please try again in a few minutes." : body.error,
      };
    }
    return { state: body.state === 'private' ? 'private' : 'invalid', message: body.error };
  } catch {
    return { state: 'error', message: 'Could not save the username. Check your connection and try again.' };
  }
}
