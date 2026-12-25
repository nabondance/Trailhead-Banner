import { familyColor, rankAccentColor } from './color.js';

/**
 * What every procedural style draws from.
 * @typedef {Object} ProceduralArt
 * @property {string} seed - Same seed, same background: the username, or the team hash
 * @property {string|null} rank - Rank title, sets peak height in Mountains
 * @property {string} rankColor - Hex color the palette is built from
 * @property {number} badges
 * @property {number} superbadges
 * @property {number} trails
 * @property {Array<{product: string, count: number, color: string}>} certs - Active certifications grouped by product
 * @property {number} [limitScale] - Multiplies the element limits (default 1); company banners grow it with team size
 * @property {Array<{color: string, stars: number}>} [constellations] - Company banners: one per certification for Night Sky
 */

const RANK_ORDER = [
  'Scout',
  'Hiker',
  'Explorer',
  'Adventurer',
  'Mountaineer',
  'Expeditioner',
  'Ranger',
  'Double Star Ranger',
  'Triple Star Ranger',
  'Four Star Ranger',
  'Five Star Ranger',
  'All Star Ranger',
];

export const rankTier = (rank) =>
  RANK_ORDER.includes(rank) ? RANK_ORDER.indexOf(rank) / (RANK_ORDER.length - 1) : 0.5;

// One entry per product family, so 70 certifications stay readable
export function certFamilies(certs) {
  const byProduct = new Map();
  for (const c of certs) {
    if (c.status?.expired || c.status?.title === 'Retired') continue;
    const product = c.product || 'Other';
    byProduct.set(product, (byProduct.get(product) || 0) + 1);
  }
  return [...byProduct].map(([product, count]) => ({
    product,
    count,
    color: familyColor(product),
  }));
}

/** @returns {ProceduralArt} */
export function buildProceduralData(username, data = {}) {
  const { rankData, badgesData, superbadgesData, certificationsData } = data;
  const rank = rankData?.rank?.title || 'Scout';
  return {
    seed: username || 'default',
    rank,
    rankColor: rankAccentColor(rank),
    badges: rankData?.earnedBadgesCount ?? badgesData?.trailheadStats?.earnedBadgesCount ?? 0,
    superbadges: badgesData?.trailheadStats?.superbadgeCount ?? superbadgesData?.trailheadStats?.superbadgeCount ?? 0,
    trails: rankData?.completedTrailCount ?? 0,
    certs: certFamilies(certificationsData?.certifications ?? []),
  };
}

// A team has no rank of its own: the art takes the rank most teammates hold (ties go to the higher rank)
// and is seeded by the team hash, so the same team always gets the same background
/** @returns {ProceduralArt} */
export function buildCompanyProceduralData(aggregated = {}, teamHash = 'company') {
  const members = aggregated.perUserData ?? [];
  // Sorted copy: the aggregate lists certifications in the order teammates were fetched, which changes between runs
  const certifications = [...(aggregated.certificationsData?.certifications ?? [])].sort((a, b) =>
    a.title < b.title ? -1 : a.title > b.title ? 1 : 0
  );
  const rankCounts = new Map();
  for (const { rank } of members) {
    if (rank) rankCounts.set(rank, (rankCounts.get(rank) || 0) + 1);
  }
  const [rank = null] = [...rankCounts].sort((a, b) => b[1] - a[1] || rankTier(b[0]) - rankTier(a[0]))[0] ?? [];
  return {
    seed: teamHash,
    rank,
    rankColor: rankAccentColor(rank),
    badges: aggregated.counters?.badge ?? 0,
    superbadges: aggregated.counters?.superbadge ?? 0,
    // Mountains adds a row per 20 trails; for a team, one row per teammate reads better
    trails: members.length * 20,
    // Team totals outgrow one person's limits: grow them slowly, and stop at 4 (8 teammates) so big teams
    // don't become a solid wall and Cells/Currents stay under ~200 ms
    limitScale: Math.min(4, 1 + Math.log2(Math.max(1, members.length))),
    certs: certFamilies(certifications),
    constellations: certifications
      .filter((c) => !c.isRetired && c.activeHolderCount > 0)
      .map((c) => ({ color: familyColor(c.product || 'Other'), stars: c.activeHolderCount }))
      .sort((a, b) => b.stars - a.stars),
  };
}
