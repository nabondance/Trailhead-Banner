import { getImage } from '../../utils/cacheUtils.js';
import { buildSfdxHardisBannerImageUrl } from '../../utils/sfdxHardisBadgeUtils.js';
import { prepareCountedIcons, hiddenCountedIcons } from './countedIcons.js';

/**
 * Company sfdx-hardis Training Badge Component
 * Renders up to 3 sfdx-hardis training badge icons (level 3 → 2 → 1), one per
 * level held as highest by a team member, with a ×N circle badge overlay when N > 1.
 *
 * Layout: dynamic width based on how many levels are present.
 */

// Display order: highest level first (left to right)
const LEVEL_ORDER = [3, 2, 1];

const DEFAULT_LOGO_HEIGHT = 100;

/**
 * Prepare company sfdx-hardis badge icons for rendering.
 * @param {Object} sfdxHardisCounts - { 3: N, 2: N, 1: N }
 * @param {Object} options
 * @param {boolean} options.displaySfdxHardisBadges - Whether to display sfdx-hardis badge icons
 * @param {number} logoHeight - Icon height
 * @returns {Promise<Object>}
 */
async function prepareCompanySfdxHardisBadge(sfdxHardisCounts, options = {}, logoHeight = DEFAULT_LOGO_HEIGHT) {
  if (options.displaySfdxHardisBadges === false) {
    return hiddenCountedIcons();
  }

  return prepareCountedIcons({
    entries: LEVEL_ORDER.map((level) => ({ key: level, count: sfdxHardisCounts?.[level] ?? 0 })).filter(
      ({ count }) => count > 0
    ),
    loadIcon: async (level) => {
      const imageResult = await getImage(buildSfdxHardisBannerImageUrl(level), 'sfdx_hardis_badges');
      return Buffer.from(imageResult.buffer || imageResult);
    },
    logoHeight,
    describe: (level) => `sfdx-hardis badge icon for level ${level}`,
  });
}

export { prepareCompanySfdxHardisBadge };
export {
  renderCountedIcons as renderCompanySfdxHardisBadge,
  getCountedIconsWarnings as getCompanySfdxHardisBadgeWarnings,
  getCountedIconsWidth as getCompanySfdxHardisBadgeWidth,
} from './countedIcons.js';
