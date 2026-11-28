import { getRankAccentColor } from '../../utils/drawUtils.js';
import { familyColor } from './color.js';

/**
 * What every procedural style draws from.
 * @typedef {Object} ProceduralArt
 * @property {string} seed - Same seed, same background
 * @property {string|null} rank - Rank title, sets peak height in Mountains
 * @property {string} rankColor - Hex color the palette is built from
 * @property {number} badges
 * @property {number} superbadges
 * @property {number} trails
 * @property {Array<{product: string, count: number, color: string}>} certs - Active certifications grouped by product
 * @property {number} [limitScale] - Multiplies the element limits (default 1)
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
function certFamilies(certs) {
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
    rankColor: getRankAccentColor(rank),
    badges: rankData?.earnedBadgesCount ?? badgesData?.trailheadStats?.earnedBadgesCount ?? 0,
    superbadges: badgesData?.trailheadStats?.superbadgeCount ?? superbadgesData?.trailheadStats?.superbadgeCount ?? 0,
    trails: rankData?.completedTrailCount ?? 0,
    certs: certFamilies(certificationsData?.certifications ?? []),
  };
}
