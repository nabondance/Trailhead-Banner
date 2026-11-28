// Canvas reveal effects for a freshly generated banner. Each effect takes (canvas, img, onDone),
// starts animating right away, calls onDone when finished and returns a function that stops it.

const MASK_SCALE = 4;

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

function makeFbm(seed = 1) {
  const hash = (x, y) => {
    let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(seed, 1442695041);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const fade = (t) => t * t * (3 - 2 * t);
  const noise = (x, y) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const u = fade(x - xi);
    const v = fade(y - yi);
    const a = hash(xi, yi);
    const b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1);
    const d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  return (x, y, octaves = 4) => {
    let sum = 0;
    let amp = 0.5;
    let freq = 1;
    let norm = 0;
    for (let i = 0; i < octaves; i++) {
      sum += amp * noise(x * freq, y * freq);
      norm += amp;
      amp *= 0.5;
      freq *= 2;
    }
    return sum / norm;
  };
}

function fitCanvas(canvas, img) {
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  return canvas.getContext('2d');
}

// A failed reveal must not leave the banner hidden: on any error, skip straight to the end
function failSafe(effect) {
  return (canvas, img, onDone) => {
    try {
      return effect(canvas, img, onDone);
    } catch (error) {
      console.error('Reveal effect failed:', error);
      onDone();
      return () => {};
    }
  };
}

function animate(duration, frame, onDone) {
  let raf;
  const start = performance.now();
  const tick = (now) => {
    const t = clamp01((now - start) / duration);
    try {
      frame(t);
    } catch (error) {
      console.error('Reveal effect failed:', error);
      onDone?.();
      return;
    }
    if (t < 1) raf = requestAnimationFrame(tick);
    else onDone?.();
  };
  raf = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(raf);
}

function normalize(field) {
  let min = Infinity;
  let max = -Infinity;
  for (const v of field) {
    if (v < min) min = v;
    if (v > max) max = v;
  }
  const range = max - min || 1;
  for (let i = 0; i < field.length; i++) field[i] = (field[i] - min) / range;
  return field;
}

// Reveals the pixels whose field value is below a rising threshold. The mask is computed at
// 1/MASK_SCALE resolution and upscaled with smoothing, which is what makes the edges soft.
// `field(w, h)` returns a Float32Array in [0, 1]; `edge` tints the soft band where the mask is opening.
function maskReveal(canvas, img, { duration, field, softness, edge, onDone }) {
  const ctx = fitCanvas(canvas, img);
  const W = canvas.width;
  const H = canvas.height;
  const w = Math.ceil(W / MASK_SCALE);
  const h = Math.ceil(H / MASK_SCALE);

  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = w;
  maskCanvas.height = h;
  const maskCtx = maskCanvas.getContext('2d');
  const mask = maskCtx.createImageData(w, h);

  const edgeCanvas = document.createElement('canvas');
  edgeCanvas.width = w;
  edgeCanvas.height = h;
  const edgeCtx = edgeCanvas.getContext('2d');
  const edgeData = edgeCtx.createImageData(w, h);

  const values = field(w, h);

  return animate(
    duration,
    (t) => {
      const threshold = easeInOut(t) * (1 + softness);
      for (let i = 0; i < values.length; i++) {
        const alpha = clamp01((threshold - values[i]) / softness);
        mask.data[i * 4] = 255;
        mask.data[i * 4 + 1] = 255;
        mask.data[i * 4 + 2] = 255;
        mask.data[i * 4 + 3] = alpha * 255;
        edgeData.data[i * 4] = edge.color[0];
        edgeData.data[i * 4 + 1] = edge.color[1];
        edgeData.data[i * 4 + 2] = edge.color[2];
        edgeData.data[i * 4 + 3] = alpha * (1 - alpha) * 4 * edge.strength * 255;
      }
      maskCtx.putImageData(mask, 0, 0);

      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, W, H);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(maskCanvas, 0, 0, W, H);
      ctx.globalCompositeOperation = 'source-in';
      ctx.drawImage(img, 0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';
      if (t < 1) {
        edgeCtx.putImageData(edgeData, 0, 0);
        ctx.drawImage(edgeCanvas, 0, 0, W, H);
      }
    },
    onDone
  );
}

export const inkBloom = failSafe((canvas, img, onDone) => {
  const fbm = makeFbm(7);
  return maskReveal(canvas, img, {
    onDone,
    duration: 2900,
    softness: 0.08,
    edge: { color: [0, 30, 70], strength: 0.55 },
    field: (w, h) => {
      const f = new Float32Array(w * h);
      const cx = w * 0.32;
      const cy = h * 0.55;
      const maxDist = Math.hypot(w, h) * 0.75;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const d = Math.hypot(x - cx, (y - cy) * 1.6) / maxDist;
          f[y * w + x] = 0.6 * d + 0.4 * fbm(x / (h * 0.3), y / (h * 0.3), 5);
        }
      }
      return normalize(f);
    },
  });
});

export const pixelate = failSafe((canvas, img, onDone) => {
  const ctx = fitCanvas(canvas, img);
  const W = canvas.width;
  const H = canvas.height;
  const small = document.createElement('canvas');
  const smallCtx = small.getContext('2d');
  const steps = [96, 64, 48, 32, 24, 16, 12, 8, 6, 4, 3, 2, 1];
  let lastBlock = null;
  return animate(
    3600,
    (t) => {
      const block = steps[Math.min(steps.length - 1, Math.floor(easeInOut(t) * steps.length))];
      // Resizing a canvas reallocates it, so only downscale again when the block size changes
      if (block !== 1 && block !== lastBlock) {
        small.width = Math.ceil(W / block);
        small.height = Math.ceil(H / block);
        smallCtx.drawImage(img, 0, 0, small.width, small.height);
      }
      lastBlock = block;
      ctx.clearRect(0, 0, W, H);
      ctx.globalAlpha = clamp01(t * 4);
      if (block === 1) {
        ctx.drawImage(img, 0, 0, W, H);
      } else {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(small, 0, 0, W, H);
      }
      ctx.globalAlpha = 1;
    },
    onDone
  );
});
