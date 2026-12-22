'use client';

import { useEffect, useRef } from 'react';

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

// Stable per-dot randomness between 0 and 1
const hash = (x, y) => {
  const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

function sizeCanvas(canvas, width, height) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  canvas.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
}

/**
 * Calls draw(seconds, color) on every frame, `color` being the canvas's CSS color. Nothing runs while the
 * tab is hidden or the canvas is off screen; with reduced motion it draws one still frame, again only when the theme or size changes.
 */
function animate(canvas, draw) {
  const reduced = matchMedia(REDUCED_MOTION);
  let raf = 0;
  let color;
  let onScreen = true;
  const frame = (now) => {
    draw(now / 1000, color);
    raf = requestAnimationFrame(frame);
  };
  const restart = () => {
    cancelAnimationFrame(raf);
    color = getComputedStyle(canvas).color;
    if (reduced.matches) draw(0, color);
    else if (onScreen && !document.hidden) raf = requestAnimationFrame(frame);
  };
  const theme = new MutationObserver(restart);
  theme.observe(document.documentElement, { attributeFilter: ['class'] });
  const view = new IntersectionObserver((entries) => {
    const now = entries.at(-1).isIntersecting;
    if (now === onScreen) return;
    onScreen = now;
    restart();
  });
  view.observe(canvas);
  reduced.addEventListener('change', restart);
  document.addEventListener('visibilitychange', restart);
  restart();
  return {
    restart,
    stop() {
      cancelAnimationFrame(raf);
      theme.disconnect();
      view.disconnect();
      reduced.removeEventListener('change', restart);
      document.removeEventListener('visibilitychange', restart);
    },
  };
}

const STEP = 26;
const SIDE_REACH = 440;
const BOTTOM_REACH = 220;
const POINTER_REACH = 120;

/**
 * Twinkling dots over the whole page, footer included: dense at the sides and along the bottom, lighter in
 * the middle, quiet behind `data-dots-calm`, never on the text of `data-dots-avoid`, swelling under the mouse.
 */
export function PageDots() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const box = canvas.parentElement;
    const ctx = canvas.getContext('2d');
    const pointer = { x: -1e4, y: -1e4 };
    let dots = [];
    let width = 0;
    let height = 0;
    let drawnOnce = false;

    const build = () => {
      width = box.clientWidth;
      height = box.clientHeight;
      sizeCanvas(canvas, width, height);
      drawnOnce = false;
      const origin = box.getBoundingClientRect();
      const calm = document.querySelector('[data-dots-calm]').getBoundingClientRect();
      const calmX = calm.left - origin.left + calm.width / 2;
      const calmY = calm.top - origin.top + calm.height / 2;
      const avoid = [...document.querySelectorAll('[data-dots-avoid]')].flatMap((node) => {
        const range = document.createRange();
        range.selectNodeContents(node);
        return [...range.getClientRects()].map((r) => [
          r.left - origin.left - 8,
          r.top - origin.top - 6,
          r.right - origin.left + 8,
          r.bottom - origin.top + 6,
        ]);
      });
      dots = [];
      const left = (width - (Math.floor(width / STEP) - 1) * STEP) / 2;
      for (let y = STEP / 2; y < height; y += STEP)
        for (let x = left; x < width; x += STEP) {
          const seed = hash(x, y);
          const side = Math.max(0, 1 - Math.min(x, width - x) / SIDE_REACH) ** 1.2;
          const bottom = Math.max(0, 1 - (height - y) / BOTTOM_REACH) ** 0.7;
          const density = Math.max(0.3, side, bottom);
          if (seed > density + 0.35) continue;
          if (avoid.some(([l, t, r, b]) => x > l && x < r && y > t && y < b)) continue;
          const fromCalm = Math.hypot((x - calmX) / (calm.width / 2 + 120), (y - calmY) / (calm.height / 2 + 80));
          const quiet = 1 - Math.max(0, 1 - fromCalm) ** 0.8 * 0.85;
          dots.push({ x, y, seed, strength: (0.4 + 0.6 * density) * quiet });
        }
    };

    const draw = (time, color) => {
      const { left, top } = canvas.getBoundingClientRect();
      // Only the rows on screen, except the first time (a fast scroll then shows older dots, never a blank) and
      // for a still frame (time 0), which scrolling doesn't redraw
      const partial = drawnOnce && time > 0;
      const from = partial ? -top - STEP : 0;
      const to = partial ? window.innerHeight - top + STEP : height;
      drawnOnce = true;
      ctx.clearRect(0, from, width, to - from);
      ctx.fillStyle = color;
      for (const { x, y, seed, strength } of dots) {
        if (y < from + 4 || y > to - 4) continue;
        let v = (0.5 + 0.5 * Math.sin(time * (0.6 + seed * 1.4) + seed * 40)) ** 2 * strength;
        const near = Math.hypot(x + left - pointer.x, y + top - pointer.y);
        if (near < POINTER_REACH) v = Math.max(v, (1 - near / POINTER_REACH) ** 2 * 0.9);
        if (v < 0.06) continue;
        ctx.globalAlpha = 0.2 + 0.75 * v;
        ctx.beginPath();
        ctx.arc(x, y, 0.6 + 2.4 * v, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const move = (e) => {
      if (e.pointerType === 'touch') return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };
    const leave = () => {
      pointer.x = -1e4;
      pointer.y = -1e4;
    };

    build();
    const animation = animate(canvas, draw);
    const resize = new ResizeObserver(() => {
      build();
      animation.restart();
    });
    resize.observe(box);
    window.addEventListener('pointermove', move);
    document.documentElement.addEventListener('pointerleave', leave);
    return () => {
      animation.stop();
      resize.disconnect();
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  }, []);

  return (
    <div
      aria-hidden='true'
      className='pointer-events-none absolute inset-0 -z-10 overflow-hidden opacity-90 dark:opacity-70'
    >
      {/* The logo purple vanishes on the dark page: there, the reading purple */}
      <canvas ref={ref} className='block text-logo dark:text-brand' />
    </div>
  );
}

/** The number 404 in Anta, drawn as twinkling dots: a grid sampled inside the glyphs. */
export function DotNumber() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const wide = matchMedia('(min-width: 640px)');
    const [family] = getComputedStyle(canvas).fontFamily.split(',');
    let dots = [];
    let width = 0;
    let height = 0;
    let animation;
    let unmounted = false;

    const build = () => {
      const size = wide.matches ? 224 : 144;
      const step = size / 30;
      const glyphs = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      glyphs.font = `${size}px ${family}`;
      width = Math.ceil(glyphs.measureText('404').width);
      height = Math.ceil(size * 0.78);
      glyphs.canvas.width = width;
      glyphs.canvas.height = height;
      // Resizing a canvas resets its font
      glyphs.font = `${size}px ${family}`;
      glyphs.fillText('404', 0, height - 1);
      const { data } = glyphs.getImageData(0, 0, width, height);
      sizeCanvas(canvas, width, height);
      dots = [];
      const left = (width - Math.floor(width / step) * step) / 2;
      for (let y = step / 2; y < height; y += step)
        for (let x = left; x < width; x += step)
          if (data[(Math.round(y) * width + Math.round(x)) * 4 + 3] > 128)
            dots.push({ x, y, seed: hash(x, y), radius: step * 0.36 });
    };

    const draw = (time, color) => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = color;
      for (const { x, y, seed, radius } of dots) {
        const v = 0.5 + 0.5 * Math.sin(time * (0.5 + seed * 1.2) + seed * 50);
        ctx.globalAlpha = 0.55 + 0.45 * v;
        ctx.beginPath();
        ctx.arc(x, y, radius * (0.75 + 0.25 * v), 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const rebuild = () => {
      if (!animation) return;
      build();
      animation.restart();
    };
    const start = () => {
      if (unmounted) return;
      build();
      animation = animate(canvas, draw);
    };
    // A font that fails to load still gets a 404, in the fallback font
    document.fonts.load(`144px ${family}`, '404').then(start, start);
    window.addEventListener('resize', rebuild);
    return () => {
      unmounted = true;
      animation?.stop();
      window.removeEventListener('resize', rebuild);
    };
  }, []);

  return (
    <p>
      <span className='sr-only'>404</span>
      <canvas ref={ref} aria-hidden='true' className='block h-[113px] font-brand text-brand sm:h-[175px]' />
    </p>
  );
}

const BUTTON_WIDTH = 236;
const BUTTON_HEIGHT = 58;
const BUTTON_RADIUS = 16;
const CLOUD = 28;
const CLOUD_GAP = 6;
// Room around the button for the burst
const BURST_REACH = 200;
const BURST_SECONDS = 0.42;

// Signed distance to the button's rounded rectangle, from its center: negative inside, 0 on the edge
const edgeDistance = (x, y) => {
  const qx = Math.abs(x) - (BUTTON_WIDTH / 2 - BUTTON_RADIUS);
  const qy = Math.abs(y) - (BUTTON_HEIGHT / 2 - BUTTON_RADIUS);
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - BUTTON_RADIUS;
};

// The grid starts from the button's center and which dots exist mirrors left to right, so the cloud stays
// balanced; each dot still twinkles on its own phase
function makeCloud() {
  const cloud = [];
  const cols = Math.floor((BUTTON_WIDTH / 2 + CLOUD) / CLOUD_GAP);
  const rows = Math.floor((BUTTON_HEIGHT / 2 + CLOUD) / CLOUD_GAP);
  for (let row = -rows; row <= rows; row++)
    for (let col = -cols; col <= cols; col++) {
      const x = col * CLOUD_GAP;
      const y = row * CLOUD_GAP;
      // Clear of the label
      if (Math.abs(x) < 84 && Math.abs(y) < 16) continue;
      const distance = edgeDistance(x, y);
      if (hash(Math.abs(col), row) > Math.exp(-((distance / 8) ** 2)) * 0.9 + (distance < 0 ? 0.08 : 0)) continue;
      const nx = edgeDistance(x + 0.5, y) - edgeDistance(x - 0.5, y);
      const ny = edgeDistance(x, y + 0.5) - edgeDistance(x, y - 0.5);
      const n = Math.hypot(nx, ny) || 1;
      const fromCenter = Math.hypot(x, y) || 1;
      cloud.push({
        x,
        y,
        distance,
        near: Math.exp(-((distance / 10) ** 2)),
        // On hover: the way to the closest point of the edge
        toEdgeX: Math.abs(distance) < 26 ? (-nx / n) * distance : 0,
        toEdgeY: Math.abs(distance) < 26 ? (-ny / n) * distance : 0,
        outX: x / fromCenter,
        outY: y / fromCenter,
        seed: hash(col, row + 100),
      });
    }
  return cloud;
}

/**
 * A link with no drawn edge: a cloud of twinkling dots, densest where the edge would be. Hover and keyboard
 * focus pull the dots onto the edge; a plain click bursts them outward, then follows the link.
 */
export function DotButton({ href, children }) {
  const link = useRef(null);
  const canvasRef = useRef(null);
  const burstTimer = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const width = BUTTON_WIDTH + BURST_REACH * 2;
    const height = BUTTON_HEIGHT + BURST_REACH * 2;
    const cloud = makeCloud();
    let last = 0;
    let pull = 0;
    let burst = 0;

    const draw = (time, color) => {
      const elapsed = Math.max(0, Math.min(0.05, time - last));
      last = time;
      pull += ((link.current.matches(':hover, :focus-visible') ? 1 : 0) - pull) * Math.min(1, elapsed * 8);
      burst = burstTimer.current ? burst + elapsed : 0;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = color;
      for (const d of cloud) {
        const v = 0.5 + 0.5 * Math.sin(time * (0.9 + d.seed * 1.8) + d.seed * 50);
        const snap = Math.abs(d.distance) < 26 ? pull : 0;
        const alpha =
          ((0.15 + 0.85 * v) * (0.35 + 0.65 * d.near) + snap * 0.4) * Math.max(0, 1 - burst / BURST_SECONDS);
        if (alpha <= 0.02) continue;
        const flown = burst * (240 + d.seed * 260);
        const drift = 1.2 * (1 - snap);
        ctx.globalAlpha = Math.min(1, alpha);
        ctx.beginPath();
        ctx.arc(
          width / 2 + d.x + d.toEdgeX * pull + Math.sin(time * 1.1 + d.seed * 40) * drift + d.outX * flown,
          height / 2 + d.y + d.toEdgeY * pull + Math.cos(time * 0.9 + d.seed * 60) * drift + d.outY * flown,
          0.7 + 1.3 * v * (0.5 + 0.5 * d.near) + snap * 0.4,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    };

    const reset = () => {
      clearTimeout(burstTimer.current);
      burstTimer.current = 0;
    };
    sizeCanvas(canvas, width, height);
    const animation = animate(canvas, draw);
    // The Back button can bring this page back as it was left: burst
    const restored = (e) => e.persisted && reset();
    window.addEventListener('pageshow', restored);
    return () => {
      reset();
      animation.stop();
      window.removeEventListener('pageshow', restored);
    };
  }, []);

  const follow = (e) => {
    // New tab, new window, download: the browser's own handling, without the burst
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || matchMedia(REDUCED_MOTION).matches) return;
    e.preventDefault();
    burstTimer.current ||= setTimeout(() => {
      window.location.assign(href);
      // Still here after a while (loading stopped, or slow): bring the button back
      burstTimer.current = setTimeout(() => {
        burstTimer.current = 0;
      }, 3000);
    }, BURST_SECONDS * 1000);
  };

  return (
    <a
      ref={link}
      href={href}
      onClick={follow}
      className='relative inline-flex items-center justify-center rounded-2xl font-brand text-xl tracking-wide transition-colors duration-300 outline-none hover:text-brand focus-visible:text-brand focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-8 focus-visible:ring-offset-background motion-reduce:transition-none'
      style={{ width: BUTTON_WIDTH, height: BUTTON_HEIGHT }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden='true'
        className='pointer-events-none absolute max-w-none text-brand'
        style={{ left: -BURST_REACH, top: -BURST_REACH }}
      />
      <span data-dots-avoid className='relative'>
        {children}
      </span>
    </a>
  );
}
