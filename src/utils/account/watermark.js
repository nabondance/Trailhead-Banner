import { supabase as serviceClient } from '../supabaseUtils';
import { isCheckOutdated } from './githubCheck';
import { readSponsor } from './githubSponsor';
import { WATERMARK_STAYS } from './watermarkPerk';
import { within } from './within';

const CHECK_MS = 2000;

async function readProfile(userId) {
  const { data, error } = await serviceClient
    .from('profiles')
    .select('th_user_id, th_verified_at, github_username, sponsor_monthly, sponsor_one_time, sponsor_checked_at')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

/**
 * For a request that asks for no watermark: the Trailhead user ID of the only profile it can have that for, the one a
 * sponsor verified. Never rejects, and gives up after 2 seconds: the watermark then stays.
 * @param {() => Promise<import('@supabase/supabase-js').User|null>} findUser
 * @returns {Promise<{ user: import('@supabase/supabase-js').User|null, thUserId: string|null, outdated: boolean,
 *   failed: boolean }>} `outdated`: the sponsorship is to be checked again, `failed`: nothing could be decided
 */
export async function readWatermarkAccess(findUser) {
  let user = null;
  try {
    const profile = await within(CHECK_MS, async () => {
      user = await findUser();
      return user && readProfile(user.id);
    });
    const github = Boolean(profile?.github_username);
    const entitled = github && readSponsor(profile) && profile.th_verified_at;
    return {
      user,
      thUserId: entitled ? profile.th_user_id : null,
      outdated: github && isCheckOutdated(profile.sponsor_checked_at),
      failed: false,
    };
  } catch (error) {
    console.error('[Account] Watermark check failed:', error.message);
    return { user, thUserId: null, outdated: false, failed: true };
  }
}

/** What to tell someone who asked for no watermark and got one. */
export const refusalOf = ({ failed }) =>
  failed
    ? `${WATERMARK_STAYS} your sponsorship couldn't be checked. Please try again.`
    : `${WATERMARK_STAYS} only a sponsor can remove it, from the banner of their own verified profile.`;
