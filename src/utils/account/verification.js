import { randomInt } from 'crypto';
import GET_PROFILE_OWNER from '@/graphql/queries/getProfileOwner';
import { isUnusableErrorBody } from '@/utils/graphqlUtils';
import RedisCacheUtils from '@/utils/redisCacheUtils';
import { supabase as serviceClient } from '@/utils/supabaseUtils';
import { stopShowcase } from './showcase';

const PROFILE_API = 'https://profile.api.trailhead.com/graphql';
const TRAILHEAD_MS = 10000;
const CODE_SECONDS = 15 * 60;
const COOLDOWN_SECONDS = 3;
// Longer than a check can take, the import of the past banners included
const CHECK_SECONDS = 5 * 60;
// No 0/O, 1/I/L: the code is sometimes typed by hand
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

const codeKey = (userId) => `account:verification:${userId}`;
const checkKey = (userId) => `account:verification-check:${userId}`;

const newCode = () => `THB-${Array.from({ length: 6 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('')}`;

/**
 * The code this account was given for this Trailhead profile, null when there is none or it has expired. Reading it
 * gives it 15 more minutes.
 */
export async function readCode(userId, thUserId) {
  const pending = await RedisCacheUtils.getClient()?.getex(codeKey(userId), { ex: CODE_SECONDS });
  return pending?.thUserId === thUserId ? pending.code : null;
}

/**
 * Gives the account a code for this Trailhead profile: the same one until it expires, 15 minutes after it was last
 * shown or checked. Throws without Redis.
 */
export async function giveCode(userId, thUserId) {
  const redis = RedisCacheUtils.getClient();
  if (!redis) throw new Error('Redis is not available');
  const current = await readCode(userId, thUserId);
  if (current) return current;
  const code = newCode();
  await redis.set(codeKey(userId), { code, thUserId }, { ex: CODE_SECONDS });
  return code;
}

export async function forgetCode(userId) {
  await RedisCacheUtils.getClient()?.del(codeKey(userId));
}

/**
 * One check at a time per account, a few seconds apart: each one asks Trailhead and can read years of banners.
 * @returns {Promise<{ wait: number }|{ result: any }>} `wait`: seconds, when `run` was not called
 */
export async function oneCheckAtATime(userId, run) {
  const redis = RedisCacheUtils.getClient();
  if (!(await redis.set(checkKey(userId), 1, { nx: true, ex: CHECK_SECONDS }))) return { wait: COOLDOWN_SECONDS };
  try {
    return { result: await run() };
  } finally {
    await redis
      .expire(checkKey(userId), COOLDOWN_SECONDS)
      .catch((error) => console.error('[Account] Verification lock not released:', error.message));
  }
}

/**
 * Whether the public Trailhead profile shows the code in its company name.
 * @returns {Promise<'found' | 'absent' | 'private' | 'changed'>} `changed`: the username is no longer this profile's.
 *   Throws when Trailhead gives no answer
 */
export async function findCode({ username, thUserId, code }) {
  const response = await fetch(PROFILE_API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: GET_PROFILE_OWNER, variables: { slug: username } }),
    cache: 'no-store',
    signal: AbortSignal.timeout(TRAILHEAD_MS),
  });
  if (!response.ok) throw new Error(`Trailhead answered ${response.status}`);
  const body = await response.json();
  if (isUnusableErrorBody(body)) throw new Error('Trailhead is unavailable');
  const profile = body.data?.profile;
  if (profile?.__typename === 'PrivateProfile') return 'private';
  if (profile?.id !== thUserId) return 'changed';
  return profile.companyName?.toUpperCase().includes(code) ? 'found' : 'absent';
}

/**
 * Makes the account the only verified owner of this Trailhead profile: the latest proof wins. The showcase is off again
 * for both.
 * @returns {Promise<boolean>} false when the account claimed another profile meanwhile
 */
export async function saveVerified(userId, thUserId) {
  const { data: previous, error: readError } = await serviceClient
    .from('profiles')
    .select('id, th_verified_at')
    .eq('th_user_id', thUserId)
    .neq('id', userId)
    .not('th_verified_at', 'is', null)
    .maybeSingle();
  if (readError) throw new Error(readError.message);
  await stopShowcase(userId);
  // The database allows one verified owner: the previous one goes first
  if (previous) await setVerifiedAt(previous.id, thUserId, null);
  let verified = false;
  try {
    verified = await setVerifiedAt(userId, thUserId, new Date().toISOString());
  } finally {
    if (previous && !verified) await setVerifiedAt(previous.id, thUserId, previous.th_verified_at);
  }
  if (previous && verified) {
    await stopShowcase(previous.id).catch((error) => console.error('[Account] Showcase not stopped:', error.message));
  }
  return verified;
}

/** False when the account no longer claims this profile. */
async function setVerifiedAt(userId, thUserId, date) {
  const { data, error } = await serviceClient
    .from('profiles')
    .update({ th_verified_at: date })
    .eq('id', userId)
    .eq('th_user_id', thUserId)
    .select('id');
  if (error) throw new Error(error.message);
  return data.length === 1;
}
