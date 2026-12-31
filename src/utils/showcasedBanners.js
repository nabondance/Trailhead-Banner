import { createHash } from 'crypto';
import { cacheLife, unstable_cache } from 'next/cache';
import { SHOWN_DAYS } from './account/showcase';
import { supabase } from './supabaseUtils';

const READ_TIMEOUT_MS = 5000;
const MIN_MEMBERS = 6;
const MAX_MEMBERS = 12;

/** The Monday (UTC) of the current week, as a date. */
function currentWeek() {
  const day = new Date();
  day.setUTCDate(day.getUTCDate() - ((day.getUTCDay() + 6) % 7));
  return day.toISOString().slice(0, 10);
}

const fetchMembers = async () => {
  // Called during static builds too: a hung request must not stall the deploy
  const signal = AbortSignal.timeout(READ_TIMEOUT_MS);
  const shownSince = new Date();
  shownSince.setUTCDate(shownSince.getUTCDate() - SHOWN_DAYS);
  const [showcased, blocked] = await Promise.all([
    supabase
      .from('showcased_banners')
      .select('user_id, th_user_id, image_url, profiles!inner(trailhead_username, th_user_id)')
      .eq('enabled', true)
      .not('image_url', 'is', null)
      .gt('image_updated_at', shownSince.toISOString())
      .not('profiles.th_verified_at', 'is', null)
      .abortSignal(signal),
    supabase.from('showcase_blocked').select('th_user_id').abortSignal(signal),
  ]);
  const error = showcased.error ?? blocked.error;
  if (error) throw new Error(error.message);
  const isBlocked = new Set(blocked.data.map(({ th_user_id }) => th_user_id));
  const members = showcased.data.filter(
    ({ th_user_id, profiles }) => profiles.th_user_id === th_user_id && !isBlocked.has(th_user_id)
  );
  if (members.length < MIN_MEMBERS) return [];

  // The same pick for everyone all week, another one the next
  const week = currentWeek();
  const rank = ({ user_id }) => createHash('sha256').update(`${week}:${user_id}`).digest('hex');
  return (
    members
      .map((member) => ({ member, order: rank(member) }))
      .sort((a, b) => (a.order < b.order ? -1 : 1))
      .slice(0, MAX_MEMBERS)
      // Public from here on: nothing else about the account
      .map(({ member }) => ({ username: member.profiles.trailhead_username, src: member.image_url }))
  );
};
// A failure throws, so it is never kept
const cachedMembers = unstable_cache(fetchMembers, ['showcased-banners'], { revalidate: 300 });

// Here a failure is cached, briefly (see bannerCountUtils.js)
async function membersOrNone() {
  'use cache';
  try {
    const members = await cachedMembers();
    cacheLife({ revalidate: 300 });
    return members;
  } catch (error) {
    console.error('Error reading the showcased banners:', error);
    cacheLife({ revalidate: 60 });
    return [];
  }
}

/**
 * This week's members on the home page, who all turned "Showcase your banner" on.
 * @returns {Promise<{ username: string, src: string }[]>} empty when there are too few of them, or they can't be read
 */
export const getShowcasedMembers = async () => (supabase ? membersOrNone() : []);
