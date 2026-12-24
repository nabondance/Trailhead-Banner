import RedisCacheUtils from '@/utils/redisCacheUtils';
import { supabase as serviceClient } from '@/utils/supabaseUtils';
import { REPO } from './repo';

const API = 'https://api.github.com';

const LIST_KEY = 'github:stargazers:v1';
const LIST_SECONDS = 600;
const MAX_LIST_PAGES = 20;
const MAX_USER_PAGES = 5;
// For all the GitHub calls of one check
const CHECK_MS = 5000;
const REUSE_MS = 24 * 60 * 60 * 1000;
const COOLDOWN_SECONDS = 10;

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

async function readStored(userId) {
  const { data, error } = await serviceClient
    .from('profiles')
    .select('github_username, has_starred, star_checked_at')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

async function store(userId, githubUsername, starred) {
  const update = serviceClient
    .from('profiles')
    .update({ has_starred: starred, star_checked_at: starred === null ? null : new Date().toISOString() })
    .eq('id', userId);
  // Linked to another GitHub account during the check: this answer is not about it
  const { error } = await (githubUsername ? update.eq('github_username', githubUsername) : update);
  if (error) throw new Error(error.message);
}

export const isStarOutdated = (checkedAt) => !checkedAt || Date.now() - Date.parse(checkedAt) > REUSE_MS;

/**
 * Asks GitHub whether the account's GitHub user starred the repository, and stores the answer. Without an answer, the
 * stored one stays. `fresh`: don't answer from the cached list, which misses a star given minutes ago.
 * @param {import('@supabase/supabase-js').User} user
 * @returns {Promise<{ starred: boolean, checked: boolean }>} never rejects; `checked`: GitHub answered
 */
export async function checkStar(user, { fresh = false } = {}) {
  let starred = false;
  try {
    const stored = serviceClient && (await readStored(user.id));
    if (!stored) return { starred, checked: false };
    const { github_username: username, has_starred: before, star_checked_at: checkedAt } = stored;
    const linkedAt = user.identities?.find(({ provider }) => provider === 'github')?.created_at;
    if (before !== null && (!username || Date.parse(linkedAt) > Date.parse(checkedAt))) {
      // The star of a GitHub account that was linked before this one
      await store(user.id, username, null);
    } else {
      starred = Boolean(before);
    }
    if (!username) return { starred: false, checked: false };
    const answer = await readStar(username, fresh);
    if (answer === null) return { starred, checked: false };
    await store(user.id, username, answer);
    return { starred: answer, checked: true };
  } catch (error) {
    console.error('[Account] GitHub star not updated:', error.message);
    return { starred, checked: false };
  }
}

/** Whether the account has what a star gives, for the server to enforce it. A stored answer older than a day is checked again. */
export async function hasStarPerks(user) {
  const stored = await readStored(user.id);
  if (!stored?.github_username) return false;
  if (!isStarOutdated(stored.star_checked_at)) return Boolean(stored.has_starred);
  return (await checkStar(user)).starred;
}

/**
 * Lets an account ask for a fresh check once in a while: each one reads the whole list again, on a quota that every
 * account shares.
 * @returns {Promise<number>} seconds to wait, 0 when it can go on
 */
export async function starCheckCooldown(userId) {
  try {
    const redis = RedisCacheUtils.getClient();
    const free = !redis || (await redis.set(`github:star-check:${userId}`, 1, { nx: true, ex: COOLDOWN_SECONDS }));
    return free ? 0 : COOLDOWN_SECONDS;
  } catch (error) {
    console.error('[Account] Star check cooldown failed:', error.message);
    return 0;
  }
}
