import { getLocal } from '../../utils/cacheUtils.js';
import { prepareCountedIcons, hiddenCountedIcons } from './countedIcons.js';

/**
 * Company Agentblazer Component
 * Renders up to 3 agentblazer level icons (Legend → Innovator → Champion)
 * with a ×N circle badge overlay when N > 1.
 *
 * Layout: dynamic width based on how many levels are present.
 */

// Display order: highest prestige first (left to right).
// API numbering: Legend=3, Innovator=2, Champion=1 — Champion is the ENTRY level.
const LEVEL_ORDER = ['Legend', 'Innovator', 'Champion'];

const DEFAULT_LOGO_HEIGHT = 100;

/**
 * Prepare company agentblazer icons for rendering.
 * @param {Object} agentblazerCounts - { Innovator: N, Champion: N, Legend: N }
 * @param {Object} options
 * @param {boolean} options.displayAgentblazerIcons - Whether to display agentblazer icons
 * @param {number} options.agentblazerRankDisplay - Already factored into counts by companyDataUtils
 * @param {number} logoHeight - Icon height
 * @returns {Promise<Object>}
 */
async function prepareCompanyAgentblazer(agentblazerCounts, options = {}, logoHeight = DEFAULT_LOGO_HEIGHT) {
  if (!options.displayAgentblazerIcons) {
    return hiddenCountedIcons();
  }

  return prepareCountedIcons({
    entries: LEVEL_ORDER.map((level) => ({ key: level, count: agentblazerCounts?.[level] ?? 0 })).filter(
      ({ count }) => count > 0
    ),
    loadIcon: (level) => getLocal(`${level}.png`, 'Agentblazer'),
    logoHeight,
    describe: (level) => `Agentblazer icon for ${level}`,
  });
}

export { prepareCompanyAgentblazer };
export {
  renderCountedIcons as renderCompanyAgentblazer,
  getCountedIconsWarnings as getCompanyAgentblazerWarnings,
  getCountedIconsWidth as getCompanyAgentblazerWidth,
} from './countedIcons.js';
