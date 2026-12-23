import { readSetup } from '@/utils/bannerSetup';

/** Saves the account's setup (null clears it). Returns the message to show when it fails, else ''. */
export async function saveSetup(setup) {
  try {
    const response = await fetch('/api/account/setup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ setup }),
    });
    if (response.ok) return '';
    const { message, error } = await response.json();
    return message ?? error;
  } catch {
    return 'Could not save your setup. Check your connection and try again.';
  }
}

// The setup of a visitor who leaves to sign in, kept in their tab until they are back
const STASH_KEY = 'thb-setup';

export function stashSetup(username, setup) {
  try {
    sessionStorage.setItem(STASH_KEY, JSON.stringify({ username, setup }));
  } catch {
    // Storage blocked: they come back to an empty form
  }
}

export function takeStashedSetup() {
  try {
    const stashed = JSON.parse(sessionStorage.getItem(STASH_KEY));
    sessionStorage.removeItem(STASH_KEY);
    return stashed && { username: String(stashed.username), setup: readSetup(stashed.setup) };
  } catch {
    return null;
  }
}
