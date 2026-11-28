import { resetCtx, setFrame } from './canvas.js';
import { drawClassic } from './classic.js';
import { drawMountains } from './mountains.js';
import { drawTopo } from './topographic.js';
import { drawBauhaus } from './bauhaus.js';
import { drawCurrents } from './currents.js';
import { drawCells } from './cells.js';
import { drawSky } from './sky.js';

export { buildProceduralData, buildCompanyProceduralData } from './data.js';

// Keys match the ids in styles.js
const DRAWERS = {
  classic: drawClassic,
  mountains: drawMountains,
  topographic: drawTopo,
  bauhaus: drawBauhaus,
  currents: drawCurrents,
  cells: drawCells,
  sky: drawSky,
};

/**
 * Draw a procedural background. Unknown styles fall back to Classic.
 * @param {import('./data.js').ProceduralArt} art
 * @param {Array<{x0: number, y0: number, x1: number, y1: number, w: number}>} [fadeZones] - Where the art fades
 *   so banner content stays readable (see BANNER_SIZES)
 */
export function drawProceduralBackground(ctx, width, height, style, art, fadeZones = []) {
  const draw = Object.hasOwn(DRAWERS, style) ? DRAWERS[style] : drawClassic;
  setFrame(width, height, fadeZones, art.limitScale ?? 1);
  ctx.save();
  resetCtx(ctx);
  draw(ctx, art);
  ctx.restore();
}
