import { supabase as serviceClient } from '../supabaseUtils';
import { rankFor } from './trailheadFigures';

const PAGE = 1000;
const CERTIFICATIONS_PAGE = 100;

const COLUMNS = {
  badges: 'th_nb_badge',
  superbadges: 'th_nb_sb',
  points: 'th_nb_points',
  trails: 'th_nb_trails',
  rank: 'th_rank',
};

async function rows(request) {
  const { data, error } = await request;
  if (error) throw new Error(error.message);
  return data;
}

/** Banners saved before the Trailhead user ID was only have the username, in the letter case it was typed in. */
function bannersOf({ thUserId, username }, columns) {
  const banners = () => serviceClient.from('banners').select(columns).eq('source_env', 'production');
  return [
    () => banners().eq('th_user_id', thUserId),
    () =>
      banners()
        .is('th_user_id', null)
        .ilike('th_username', username.replace(/[\\%_]/g, '\\$&')),
  ];
}

async function readBanners(profile) {
  const columns = ['created_at', 'th_nb_certif', ...Object.values(COLUMNS)].join(', ');
  const found = [];
  for (const banners of bannersOf(profile, columns)) {
    for (let from = 0, page; !page || page.length === PAGE; from += PAGE) {
      page = await rows(
        banners()
          .order('created_at')
          .range(from, from + PAGE - 1)
      );
      found.push(...page);
    }
  }
  return found.sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at));
}

/** How many certifications were not expired on these banners, by `created_at`. */
async function countCertifications(profile, dates) {
  const counts = new Map();
  for (let from = 0; from < dates.length; from += CERTIFICATIONS_PAGE) {
    const some = dates.slice(from, from + CERTIFICATIONS_PAGE);
    for (const banners of bannersOf(profile, 'created_at, th_certif')) {
      for (const { created_at, th_certif } of await rows(banners().in('created_at', some))) {
        if (th_certif) counts.set(created_at, th_certif.filter(({ status }) => status !== 'Expired').length);
      }
    }
  }
  return counts;
}

/**
 * Adds to the account's progress the days banners were made for this Trailhead profile before, by anyone: only once the
 * account has proved the profile is its own. A day that already has figures stays as it is, so it can run twice.
 * @param {{ userId: string, thUserId: string, username: string }} account
 */
export async function addPastProgress({ userId, thUserId, username }) {
  const profile = { thUserId, username };
  const days = new Map();
  const certifiedAt = new Map();
  for (const banner of await readBanners(profile)) {
    const day = banner.created_at.slice(0, 10);
    const figures = days.get(day) ?? {};
    // A figure the banner did not load is saved as 0 or null: the day keeps the last one loaded
    for (const [figure, column] of Object.entries(COLUMNS)) figures[figure] = banner[column] || figures[figure] || null;
    days.set(day, figures);
    if (banner.th_nb_certif) certifiedAt.set(day, banner.created_at);
  }
  const certifications = await countCertifications(profile, [...certifiedAt.values()]);

  const snapshots = [...days]
    .map(([day, figures]) => ({
      user_id: userId,
      th_user_id: thUserId,
      taken_on: day,
      ...figures,
      rank: figures.rank ?? rankFor(figures),
      certifications: certifications.get(certifiedAt.get(day)) ?? null,
    }))
    .filter(({ badges, superbadges, certifications: certified }) => badges || superbadges || certified);
  for (let from = 0; from < snapshots.length; from += PAGE) {
    await rows(
      serviceClient.from('progress_snapshots').upsert(snapshots.slice(from, from + PAGE), {
        onConflict: 'user_id,th_user_id,taken_on',
        ignoreDuplicates: true,
      })
    );
  }
}
