import RedisCacheUtils from '@/utils/redisCacheUtils';
import { supabase as serviceClient } from '@/utils/supabaseUtils';

const REUSE_MS = 24 * 60 * 60 * 1000;
const COOLDOWN_SECONDS = 10;

export const isCheckOutdated = (checkedAt) => !checkedAt || Date.now() - Date.parse(checkedAt) > REUSE_MS;

/**
 * Something GitHub says about an account's GitHub user, stored in its profile.
 * @param {Object} options
 * @param {string} options.label for the logs
 * @param {string} options.checkedAtColumn
 * @param {Object} options.unknown the columns of an answer, with their values before any check
 * @param {(username: string, fresh: boolean) => Promise<Object|null>} options.read the columns to store, null when
 *   GitHub can't say
 */
export function createGithubCheck({ label, checkedAtColumn, unknown, read }) {
  const columns = ['github_username', checkedAtColumn, ...Object.keys(unknown)].join(', ');

  async function readStored(userId) {
    const { data, error } = await serviceClient.from('profiles').select(columns).eq('id', userId).maybeSingle();
    if (error) throw new Error(error.message);
    return data;
  }

  async function store(userId, githubUsername, answer) {
    const update = serviceClient
      .from('profiles')
      .update({ ...(answer ?? unknown), [checkedAtColumn]: answer && new Date().toISOString() })
      .eq('id', userId);
    // Linked to another GitHub account during the check: this answer is not about it
    const { error } = await (githubUsername ? update.eq('github_username', githubUsername) : update);
    if (error) throw new Error(error.message);
  }

  /**
   * Asks GitHub and stores the answer. Without an answer, the stored one stays.
   * @param {import('@supabase/supabase-js').User} user
   * @returns {Promise<{ answer: Object, checked: boolean }>} never rejects; `checked`: GitHub answered
   */
  async function check(user, { fresh = false } = {}) {
    let answer = unknown;
    try {
      const stored = serviceClient && (await readStored(user.id));
      if (!stored) return { answer, checked: false };
      const { github_username: username, [checkedAtColumn]: checkedAt, ...before } = stored;
      const linkedAt = user.identities?.find(({ provider }) => provider === 'github')?.created_at;
      if (checkedAt && (!username || Date.parse(linkedAt) > Date.parse(checkedAt))) {
        // The answer about a GitHub account that was linked before this one
        await store(user.id, username, null);
      } else {
        answer = before;
      }
      if (!username) return { answer: unknown, checked: false };
      const latest = await read(username, fresh);
      if (!latest) return { answer, checked: false };
      await store(user.id, username, latest);
      return { answer: latest, checked: true };
    } catch (error) {
      console.error(`[Account] ${label} not updated:`, error.message);
      return { answer, checked: false };
    }
  }

  return { check, readStored };
}

/**
 * Lets an account ask for a fresh check once in a while: each one reads the whole list again, on a quota that every
 * account shares.
 * @returns {Promise<number>} seconds to wait, 0 when it can go on
 */
export async function githubCheckCooldown(name, userId) {
  try {
    const redis = RedisCacheUtils.getClient();
    const free = !redis || (await redis.set(`github:${name}-check:${userId}`, 1, { nx: true, ex: COOLDOWN_SECONDS }));
    return free ? 0 : COOLDOWN_SECONDS;
  } catch (error) {
    console.error(`[Account] GitHub ${name} check cooldown failed:`, error.message);
    return 0;
  }
}
