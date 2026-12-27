import { loadImage } from '@napi-rs/canvas';
import { Timer } from '../../utils/timerUtils.js';
import { generateCountBadgeSvg, loadSvgImage } from '../../utils/drawUtils.js';

/**
 * Counted icons helper (not a component on its own)
 * A row of icons, each with a ×N circle badge overlay when N > 1.
 * Shared by the companyAgentblazer and companySfdxHardisBadge components,
 * which are drawn side by side in the company top bar.
 */

const ICON_SPACING = 8;
const BADGE_RADIUS_RATIO = 0.18; // Badge circle size relative to icon height
const BADGE_BG_COLOR = '#8a00c4'; // THB purple, same as the superbadge ×N badges

/**
 * Load the icons of a row, in parallel. A failed icon is skipped with a warning.
 * @param {Object} params
 * @param {Array<{key: string|number, count: number}>} params.entries - Icons in display order, with a count above 0
 * @param {Function} params.loadIcon - async (key) => image buffer
 * @param {number} params.logoHeight - Icon height
 * @param {Function} params.describe - (key) => name of the icon in the warning
 * @returns {Promise<Object>}
 */
async function prepareCountedIcons({ entries, loadIcon, logoHeight, describe }) {
  const timer = new Timer();
  timer.start('load');
  const warnings = [];

  const icons = (
    await Promise.all(
      entries.map(async ({ key, count }) => {
        try {
          const image = await loadImage(await loadIcon(key));
          return {
            key,
            count,
            image,
            badgeImage: count > 1 ? await loadSvgImage(generateCountBadgeSvg(count, BADGE_BG_COLOR)) : null,
            width: (image.width / image.height) * logoHeight,
            height: logoHeight,
            showBadge: count > 1,
          };
        } catch (error) {
          console.error(`Error loading ${describe(key)}:`, error);
          warnings.push(`Error loading ${describe(key)}: ${error.message}`);
          return null;
        }
      })
    )
  ).filter(Boolean);

  return {
    shouldRender: icons.length > 0,
    icons,
    totalWidth: icons.reduce((sum, icon) => sum + icon.width, 0) + Math.max(0, icons.length - 1) * ICON_SPACING,
    height: logoHeight,
    warnings,
    timings: timer.end('load').get(),
  };
}

/** Result of a row that is switched off. */
function hiddenCountedIcons() {
  return { shouldRender: false, icons: [], totalWidth: 0, height: 0, warnings: [], timings: {} };
}

/**
 * Render a row of counted icons to canvas.
 * @param {CanvasRenderingContext2D} ctx
 * @param {Object} prepared - From prepareCountedIcons()
 * @param {number} x - Start X position
 * @param {number} y - Start Y position
 */
async function renderCountedIcons(ctx, prepared, x, y) {
  if (!prepared.shouldRender || prepared.icons.length === 0) {
    return;
  }

  let currentX = x;

  for (const icon of prepared.icons) {
    ctx.drawImage(icon.image, currentX, y, icon.width, icon.height);

    if (icon.showBadge && icon.badgeImage) {
      const badgeRadius = icon.height * BADGE_RADIUS_RATIO;
      const badgeCX = currentX + icon.width - badgeRadius * 0.5;
      const badgeCY = y + icon.height - badgeRadius * 1.0;
      ctx.globalAlpha = 1.0;
      ctx.drawImage(icon.badgeImage, badgeCX - badgeRadius, badgeCY - badgeRadius, badgeRadius * 2, badgeRadius * 2);
    }

    currentX += icon.width + ICON_SPACING;
  }
}

function getCountedIconsWarnings(prepared) {
  return prepared?.warnings || [];
}

/** Total rendered width of the row, 0 when nothing is drawn. */
function getCountedIconsWidth(prepared) {
  return prepared?.shouldRender ? (prepared.totalWidth ?? 0) : 0;
}

export { prepareCountedIcons, hiddenCountedIcons, renderCountedIcons, getCountedIconsWarnings, getCountedIconsWidth };
