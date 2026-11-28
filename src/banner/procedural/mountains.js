import {
  W,
  H,
  clamp,
  glowDot,
  makeCalm,
  makeNoise,
  palette,
  rankTier,
  resetCtx,
  rgba,
  seeded,
  vignette,
} from './core.js';

// Mountains: layered noise mountains; each certification family lights a stretch of ridgeline in its color.
export function drawMountains(ctx, d) {
  const rng = seeded(d.username, 'mountains');
  const noise = makeNoise(rng);
  const pal = palette(d.rankColor);
  const calm = makeCalm();
  const tier = rankTier(d.rank);
  resetCtx(ctx);

  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, pal.c(-25, 50, 7));
  sky.addColorStop(0.6, pal.c(0, 55, 16 + tier * 10));
  sky.addColorStop(1, pal.c(30, 70, 32 + tier * 14));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  const sunX = W * (0.15 + rng() * 0.7);
  const sunY = H * (0.3 + (1 - tier) * 0.2);
  ctx.globalCompositeOperation = 'lighter';
  const sg = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, 300);
  sg.addColorStop(0, pal.c(40, 90, 70, 0.35));
  sg.addColorStop(1, pal.c(40, 90, 70, 0));
  ctx.fillStyle = sg;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = pal.c(40, 90, 82, 0.8);
  ctx.beginPath();
  ctx.arc(sunX, sunY, 26, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < Math.min(d.superbadges, 40); i++) {
    const x = rng() * W;
    const y = rng() * H * 0.4;
    glowDot(ctx, x, y, 5, '#FFFFFF', 0.6 * calm(x, y));
  }
  ctx.globalCompositeOperation = 'source-over';

  // More completed trails, more mountain rows
  const layers = clamp(3 + Math.floor(d.trails / 20), 3, 8);
  const depth = 1 / (layers - 1);
  const ridge = (i, x) => {
    let n = 0;
    let amp = 1;
    let fr = 0.0016 * (1 + i * 1.75 * depth);
    let tot = 0;
    for (let oc = 0; oc < 4; oc++) {
      n += (1 - Math.abs(noise(x * fr + i * 31.7, i * 7.3))) * amp;
      tot += amp;
      amp *= 0.5;
      fr *= 2.1;
    }
    n /= tot;
    const base = H * (0.42 + i * 0.5 * depth);
    const height = H * (0.25 + tier * 0.15) * (1 - i * 0.5 * depth);
    return base + height * 0.5 - n * height;
  };

  const glows = planRidgeGlows(d, rng, layers);

  for (let i = 0; i < layers; i++) {
    const L = 30 - i * 23 * depth;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 4) ctx.lineTo(x, ridge(i, x));
    ctx.lineTo(W, H);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, H * (0.2 + i * 0.5 * depth), 0, H);
    g.addColorStop(0, pal.c(10 - i * 20 * depth, 35, L + 5));
    g.addColorStop(1, pal.c(-10, 40, Math.max(3, L - 6)));
    ctx.fillStyle = g;
    ctx.fill();

    for (const gl of glows) {
      if (gl.layer !== i) continue;
      ctx.strokeStyle = gl.color;
      ctx.shadowColor = rgba(gl.color, 0.9);
      ctx.shadowBlur = 12;
      ctx.lineWidth = 2;
      for (let x = gl.x0; x < gl.x0 + gl.span; x += 8) {
        ctx.globalAlpha = 0.95 * Math.sin((Math.PI * (x + 4 - gl.x0)) / gl.span);
        ctx.beginPath();
        ctx.moveTo(x, ridge(i, x) + 1);
        ctx.lineTo(x + 8, ridge(i, x + 8) + 1);
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
    }
    ctx.globalAlpha = 1;

    if (i < layers - 1) {
      const mist = ctx.createLinearGradient(0, H * (0.35 + i * 0.5 * depth), 0, H);
      mist.addColorStop(0, pal.c(30, 60, 40, 0));
      mist.addColorStop(1, pal.c(30, 60, 40, 0.1));
      ctx.fillStyle = mist;
      ctx.fillRect(0, 0, W, H);
    }
  }
  resetCtx(ctx);
  vignette(ctx);
}

// Spread the families over the rows (all but the front one), the most-held first; a family's stretch
// of ridgeline grows with its number of certifications
function planRidgeGlows(d, rng, layers) {
  const families = [...d.certs].sort((a, b) => (b.count ?? 1) - (a.count ?? 1));
  const rows = Array.from({ length: layers - 1 }, () => []);
  families.forEach((cert, f) => rows[f % rows.length].push(cert));
  const glows = [];
  rows.forEach((certs, layer) => {
    const slotW = W / Math.max(1, certs.length);
    certs.forEach((cert, k) => {
      const span = slotW * Math.min(0.9, 0.4 + 0.12 * Math.sqrt(cert.count ?? 1));
      glows.push({ layer, color: cert.color, span, x0: k * slotW + rng() * (slotW - span) });
    });
  });
  return glows;
}
