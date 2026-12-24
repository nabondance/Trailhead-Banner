// An SVG file cannot read CSS variables: this is --logo
export const LOGO = '#8a00c4';
export const STEP = 26;
const SIDE_REACH = 440;
// A whole number of rows: anchored to the bottom, the last page row sits 13px above the footer border
// and the footer's first row 13px below it, so the grid runs on across the border
export const TILE_HEIGHT = STEP * 154;
export const TILE_WIDTH = 520;

// Seeded so every deploy draws the same dots
function makeSideDots(seed) {
  let a = seed;
  const rand = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const dots = [];
  for (let y = 13; y < TILE_HEIGHT; y += STEP) {
    // Each row gets its own curve, so the shrink is not the same ruler on every line
    const sizeCurve = 0.45 + rand() * 0.6;
    const fadeCurve = 0.6 + rand() * 0.8;
    for (let x = 13; x < SIDE_REACH + 80; x += STEP) {
      const t = Math.max(0, 1 - x / SIDE_REACH);
      if (rand() >= t ** 1.2) continue;
      dots.push([x, y, 0.5 + 1.6 * t ** sizeCurve, 0.25 + 0.75 * t ** fadeCurve]);
    }
  }
  return dots;
}

const tile = (dots) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${TILE_WIDTH}" height="${TILE_HEIGHT}">${dots
    .map(
      ([x, y, r, o]) =>
        `<circle cx="${x}" cy="${y}" r="${r.toFixed(2)}" fill="${LOGO}" fill-opacity="${o.toFixed(2)}"/>`
    )
    .join('')}</svg>`;

/** The side dots by file name, served by src/app/dots/[file]/route.js. */
export const SIDE_TILES = {
  'left.svg': () => tile(makeSideDots(7)),
  'right.svg': () => tile(makeSideDots(42)),
};
