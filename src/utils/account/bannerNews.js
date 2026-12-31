import { isCountedCertification } from '../imageUtils';
import { calculateRequiredQueries } from '../queryDependencyCalculator';

/**
 * What changed on a Trailhead profile since a banner ("news"): how many new certifications, superbadges and other
 * badges, and the new rank. Lower counts, expired certifications and retired ones the banner leaves out are not news.
 * @typedef {{ certifications: number, superbadges: number, badges: number, rank: string|null }} News
 */

// A certification can reach the Trailhead profile some days after its date
const LATE_MS = 7 * 24 * 60 * 60 * 1000;

/** Certifications a banner did not have yet. Its date rules out an old one that was only renamed. */
function certificationsSince(certifications, banner) {
  const from = Date.parse(banner.created_at) - LATE_MS;
  const shown = new Set((banner.th_certif ?? []).map(({ title }) => title));
  // Trailhead dates have no leading zeros: 2026-4-2
  const time = (date) => {
    const [year, month, day] = (date ?? '').slice(0, 10).split('-').map(Number);
    return Date.UTC(year, month - 1, day);
  };
  return certifications.filter(
    (certification) =>
      time(certification.dateCompleted) >= from &&
      isCountedCertification(certification, { includeRetired: banner.thb_options?.includeRetiredCertifications }) &&
      !shown.has(certification.title)
  );
}

const gained = (now, before) => (now == null || before == null ? 0 : Math.max(0, now - before));

/**
 * @param {Object} banner - `banners` row. A figure its options did not ask Trailhead for is saved as 0: only what it
 *   shows is compared
 * @param {Object} figures - The profile now; a figure that is missing is not compared
 * @returns {News}
 */
export function newsSince(banner, { certifications, superbadges, stats }) {
  const options = banner.thb_options ?? {};
  const read = calculateRequiredQueries(options).map(({ name }) => name);
  const newSuperbadges = read.includes('GET_TRAILHEAD_BADGES_SUPERBADGE') ? gained(superbadges, banner.th_nb_sb) : 0;
  const newBadges = options.counterOrder?.includes('badge') ? gained(stats?.badges, banner.th_nb_badge) : 0;
  // With as many points as the banner had at least: a rank read earlier is not a new one
  const newRank =
    options.displayRankLogo &&
    banner.th_rank &&
    stats?.rank !== banner.th_rank &&
    stats?.points >= (banner.th_nb_points ?? 0);
  return {
    certifications:
      read.includes('GET_USER_CERTIFICATIONS') && certifications
        ? certificationsSince(certifications, banner).length
        : 0,
    superbadges: newSuperbadges,
    // Trailhead counts superbadges among the badges
    badges: Math.max(0, newBadges - newSuperbadges),
    rank: (newRank && stats.rank) || null,
  };
}

const count = (value) => (Number.isSafeInteger(value) && value > 0 ? value : 0);

/** Clean news from anything: users can write any JSON in their preferences. */
export const readNews = (raw) => ({
  certifications: count(raw?.certifications),
  superbadges: count(raw?.superbadges),
  badges: count(raw?.badges),
  rank: typeof raw?.rank === 'string' ? raw.rank.slice(0, 60) : null,
});

/** Whether there is something in `news` that was not in `seen` yet. */
export const hasNews = (news, seen = readNews(null)) =>
  ['certifications', 'superbadges', 'badges'].some((figure) => news[figure] > seen[figure]) ||
  Boolean(news.rank && news.rank !== seen.rank);
