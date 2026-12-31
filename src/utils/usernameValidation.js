export const MAX_USERNAME_LENGTH = 80;

export const TRAILHEAD_NOT_ANSWERING = "Trailhead isn't answering right now. Please try again in a few minutes.";

export const extractUsernameFromUrl = (input) => {
  const trimmedInput = input.trim();
  const urlMatch = trimmedInput.match(/https?:\/\/[^\s<>"']+/i);
  const urlCandidate = (urlMatch?.[0] || trimmedInput).replace(/[),;!?]+$/, '');

  try {
    const url = new URL(urlCandidate);
    const pathParts = url.pathname.split('/').filter(Boolean);
    const isTrailblazerMeProfile = url.hostname === 'trailblazer.me' && pathParts[0]?.toLowerCase() === 'id';
    const isSalesforceProfile =
      (url.hostname === 'www.salesforce.com' || url.hostname === 'salesforce.com') &&
      pathParts[0]?.toLowerCase() === 'trailblazer';

    if ((isTrailblazerMeProfile || isSalesforceProfile) && pathParts.length === 2) {
      return decodeURIComponent(pathParts[1]);
    }
  } catch {
    // Plain usernames are expected input too, so an invalid URL is returned unchanged.
  }

  return urlCandidate;
};

/**
 * Profile text from a paste event's clipboard, or null when it holds no link.
 * Phones sharing from the Trailhead app put the link in text/uri-list or
 * text/html and only its title in text/plain, so every format is read.
 * @param {DataTransfer} clipboardData
 * @returns {string|null}
 */
export const pastedProfileText = (clipboardData) => {
  const pasted = ['text/uri-list', 'text/plain', 'text', 'text/html']
    .map((type) => clipboardData?.getData(type))
    .filter((value, index, values) => value && values.indexOf(value) === index)
    .join('\n');
  return /https?:\/\//i.test(pasted) ? pasted : null;
};

export const validateUsernameFormat = (username) => {
  if (!username) {
    return { valid: false, state: 'invalid', message: 'Enter a username' };
  }

  if (username.startsWith('http://') || username.startsWith('https://')) {
    return { valid: false, state: 'invalid', message: "Username shouldn't be an URL" };
  }

  if (username.includes('@')) {
    return { valid: false, state: 'invalid', message: "Username shouldn't be an email address" };
  }

  if (username.includes(' ')) {
    return { valid: false, state: 'invalid', message: "Username shouldn't contain spaces" };
  }

  return { valid: true, state: 'ok', message: 'Username format is valid' };
};

// `unavailable`: no verdict on the username (Trailhead down, too many checks, no network)
export const validateUsernameWithApi = async (username) => {
  try {
    const response = await fetch(`/api/validate-username?username=${encodeURIComponent(username)}`);
    const data = await response.json();
    return response.status === 429 ? { ...data, unavailable: true } : data;
  } catch (error) {
    console.error('Error validating username:', error);
    return {
      valid: false,
      state: 'invalid',
      message: 'Unable to reach the server. Check your connection and try again.',
      unavailable: true,
    };
  }
};

// Usernames a Rewind personal link can carry (/rewind/2026/<username>):
// lowercase letters, digits, dot, underscore and dash. The API only saves
// globes under names that pass, so every saved globe has a working link.
export const REWIND_LINK_USERNAME = /^[a-z0-9._-]{1,64}$/;

/** The username in the address of a personal link, as typed: it may still have capitals or be invalid. */
export const readLinkUsername = (segment) => {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
};
