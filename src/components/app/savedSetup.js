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

// The setup and image of a visitor who leaves to sign in, kept in their tab until they are back. Not longer: a sign-in
// given up must not bring them back over what they do later
const STASH_KEY = 'thb-setup';
const STASH_MS = 15 * 60 * 1000;

/**
 * `image`: the uploaded background at the banner's size, light enough for the tab's storage. `save`: they asked to keep
 * the setup itself.
 */
export function stashSetup({ username, setup, image, save }) {
  try {
    sessionStorage.setItem(STASH_KEY, JSON.stringify({ username, setup, image, save, at: Date.now() }));
  } catch {
    // Storage blocked: they come back to an empty form
  }
}

export function takeStashedSetup() {
  try {
    const stashed = JSON.parse(sessionStorage.getItem(STASH_KEY));
    sessionStorage.removeItem(STASH_KEY);
    if (!stashed || !(Date.now() - stashed.at < STASH_MS)) return null;
    const { username, setup, image, save } = stashed;
    return { username: String(username), setup: readSetup(setup), image, save };
  } catch {
    return null;
  }
}
