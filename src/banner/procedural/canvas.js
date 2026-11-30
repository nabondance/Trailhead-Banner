import { makeNoise, seeded } from './random.js';
import { palette, rgba } from './color.js';
import { BANNER_SIZES } from '../bannerSizes.js';

// Canvas size and fade zones of the banner being drawn. Module-level so every helper can read them; set by setFrame() right before a
// style draws, which is safe because drawing is synchronous.
export let W = 0;
export let H = 0;
let ZONES = [];
let LIMIT_SCALE = 1;

export function setFrame(width, height, zones, limitScale = 1) {
  W = width;
  H = height;
  ZONES = zones;
  LIMIT_SCALE = limitScale;
}

// Element limits are tuned for one person on the 1584×396 banner: they shrink with a smaller
// canvas and grow with art.limitScale (default 1)
const { width: REF_WIDTH, height: REF_HEIGHT } = BANNER_SIZES.standard;
export const cap = (n) => Math.round(n * ((W * H) / (REF_WIDTH * REF_HEIGHT)) * LIMIT_SCALE);

const FEATHER = 60;

const smooth = (t) => t * t * (3 - 2 * t);

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// 1 = free space, lower = behind banner content
export function makeCalm(strength = 0.65) {
  return (x, y) => {
    let m = 0;
    for (const z of ZONES) {
      const dx = Math.max(z.x0 - x, 0, x - z.x1);
      const dy = Math.max(z.y0 - y, 0, y - z.y1);
      const d = Math.hypot(dx, dy);
      if (d < FEATHER) m = Math.max(m, (1 - smooth(d / FEATHER)) * z.w);
    }
    return 1 - strength * m;
  };
}

// minGap (per call): being closer than this to an earlier spot costs as much as
// sitting behind banner content, so shapes drawn around a spot (constellations)
// spread out where there is room, without hiding behind the content to do it
export function makePlacer(rng, free, { spreadWeight = 1, margin = 20 } = {}) {
  const taken = [];
  return (x0 = margin, x1 = W - margin, minGap = 0) => {
    let best = null;
    let score = -Infinity;
    for (let t = 0; t < 60; t++) {
      const x = x0 + rng() * (x1 - x0);
      const y = margin + rng() * (H - margin * 2);
      const spread = taken.length ? Math.min(...taken.map((c) => Math.hypot(c.x - x, c.y - y))) : 300;
      const crowding = minGap ? 1 - Math.min(spread, minGap) / minGap : 0;
      const s = (free(x, y) - crowding) * 3 + (Math.min(spread, 300) / 300) * spreadWeight;
      if (s > score) {
        score = s;
        best = { x, y };
      }
    }
    taken.push(best);
    return best;
  };
}

export function paintBase(ctx, pal, rng, glow = 0.16) {
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, pal.c(-12, 45, 6));
  g.addColorStop(1, pal.c(25, 50, 10));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 3; i++) {
    const x = rng() * W;
    const y = rng() * H;
    const r = 260 + rng() * 380;
    const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
    const off = i === 1 ? 42 : 0;
    rg.addColorStop(0, pal.c(off, 70, 45, glow));
    rg.addColorStop(1, pal.c(off, 70, 45, 0));
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.globalCompositeOperation = 'source-over';
}

export function vignette(ctx) {
  resetCtx(ctx);
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.62);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.5)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

export function resetCtx(ctx) {
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.shadowBlur = 0;
  ctx.shadowColor = 'rgba(0,0,0,0)';
}

export function glowDot(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(color, alpha));
  g.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

// Every style starts the same way: a random generator seeded by the profile and the style name
// (so styles differ for one profile), a noise field and the rank palette
export function startStyle(art, style) {
  const rng = seeded(art.seed, style);
  return { rng, noise: makeNoise(rng), pal: palette(art.rankColor) };
}
