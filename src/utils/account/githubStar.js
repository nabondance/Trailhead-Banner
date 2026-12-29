import RedisCacheUtils from '@/utils/redisCacheUtils';
import { createGithubCheck, isCheckOutdated } from './githubCheck';
import { REPO } from './repo';

const API = 'https://api.github.com';

const LIST_KEY = 'github:stargazers:v1';
const LIST_SECONDS = 600;
const MAX_LIST_PAGES = 20;
const MAX_USER_PAGES = 5;
// For all the GitHub calls of one check
const CHECK_MS = 5000;

async function readPage(url, { token, signal }) {
  const response = await fetch(url, {
    headers: { Accept: 'application/vnd.github+json', ...(token && { Authorization: `Bearer ${token}` }) },
    cache: 'no-store',
    signal,
  });
  if (!response.ok) {
    throw Object.assign(new Error(`GitHub answered ${response.status}`), { status: response.status });
  }
  const next = response.headers.get('link')?.match(/<(https:\/\/api\.github\.com\/[^>]+)>;\s*rel="next"/)?.[1];
  return { items: await response.json(), next };
}

/** The lowercase logins of everyone who starred the repository. Null when the list is longer than we read. */
async function readStargazers({ fresh, ...access }) {
  const cached = fresh ? null : await RedisCacheUtils.getCachedQuery(LIST_KEY);
  if (Array.isArray(cached)) return cached;
  const logins = [];
  let url = `${API}/repos/${REPO}/stargazers?per_page=100`;
  for (let page = 0; url; page++) {
    if (page === MAX_LIST_PAGES) return null;
    const { items, next } = await readPage(url, access);
    logins.push(...items.map(({ login }) => login.toLowerCase()));
    url = next;
  }
  await RedisCacheUtils.setCachedQuery(LIST_KEY, logins, LIST_SECONDS);
  return logins;
}

/** Looks for the repository in what this user starred, newest first. Null when it is not in the pages we read. */
async function readUserStars(username, access) {
  let url = `${API}/users/${encodeURIComponent(username)}/starred?per_page=100`;
  for (let page = 0; url; page++) {
    if (page === MAX_USER_PAGES) return null;
    const { items, next } = await readPage(url, access);
    if (items.some(({ full_name }) => full_name.toLowerCase() === REPO.toLowerCase())) return true;
    url = next;
  }
  return false;
}

/** Whether this GitHub user starred the repository, null when GitHub can't say. */
async function readStar(username, fresh) {
  const signal = AbortSignal.timeout(CHECK_MS);
  let token = process.env.GITHUB_TOKEN;
  try {
    if (token) {
      try {
        const logins = await readStargazers({ fresh, token, signal });
        if (logins) return logins.includes(username.toLowerCase());
      } catch (error) {
        // GitHub only gives this list to those who work on the repository
        if (![401, 403, 404].includes(error.status)) throw error;
        if (error.status === 401) token = undefined;
      }
    }
    return await readUserStars(username, { token, signal });
  } catch (error) {
    console.error('[Account] GitHub star check failed:', error.message);
    return null;
  }
}

const { check, readStored } = createGithubCheck({
  label: 'GitHub star',
  checkedAtColumn: 'star_checked_at',
  unknown: { has_starred: null },
  read: async (username, fresh) => {
    const starred = await readStar(username, fresh);
    return starred === null ? null : { has_starred: starred };
  },
});

/**
 * Asks GitHub whether the account's GitHub user starred the repository, and stores the answer. Without an answer, the
 * stored one stays. `fresh`: don't answer from the cached list, which misses a star given minutes ago.
 * @param {import('@supabase/supabase-js').User} user
 * @returns {Promise<{ starred: boolean, checked: boolean }>} never rejects; `checked`: GitHub answered
 */
export async function checkStar(user, options) {
  const { answer, checked } = await check(user, options);
  return { starred: Boolean(answer.has_starred), checked };
}

/** Whether the account has what a star gives, for the server to enforce it. A stored answer older than a day is checked again. */
export async function hasStarPerks(user) {
  const stored = await readStored(user.id);
  if (!stored?.github_username) return false;
  if (!isCheckOutdated(stored.star_checked_at)) return Boolean(stored.has_starred);
  return (await checkStar(user)).starred;
}
