import { createHash } from 'crypto';
import { cacheLife, unstable_cache } from 'next/cache';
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
  const { data, error } = await supabase
    .from('showcased_banners')
    .select('user_id, th_user_id, image_url, image_updated_at, profiles!inner(trailhead_username, th_user_id)')
    .eq('enabled', true)
    .eq('hidden', false)
    .not('image_url', 'is', null)
    .not('profiles.th_verified_at', 'is', null)
    // Called during static builds too: a hung request must not stall the deploy
    .abortSignal(AbortSignal.timeout(READ_TIMEOUT_MS));
  if (error) throw new Error(error.message);
  const members = data.filter(({ th_user_id, profiles }) => profiles.th_user_id === th_user_id);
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
      .map(({ member }) => ({
        username: member.profiles.trailhead_username,
        src: `${member.image_url}?v=${Date.parse(member.image_updated_at)}`,
      }))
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
