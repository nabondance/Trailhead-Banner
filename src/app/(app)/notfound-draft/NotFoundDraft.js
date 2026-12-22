'use client';

import { useEffect, useRef, useState } from 'react';
import Shell from '../home-draft/Shell';
import { TINTS } from '../home-draft/HomeDraft';

const STEP = 26;
const REACH = 440;

// The margin dots spread over the whole page and twinkle: dense at the edges, sparser in the middle,
// quiet behind the 404 so it reads, and swelling under the pointer
function DotTwinkle() {
  const canvas = useRef(null);

  useEffect(() => {
    const cv = canvas.current;
    const box = cv.parentElement;
    const ctx = cv.getContext('2d');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rgb = (hex) => {
      const n = parseInt(hex.slice(1), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    };
    // Logo purple in light; in dark it vanishes on the background, so the dark reading purple
    const light = rgb(TINTS.purple);
    const dark = rgb('#bf49f0');
    let [cr, cg, cb] = light;
    const pointer = { x: -1e4, y: -1e4 };
    let w = 0;
    let h = 0;
    let dots = [];
    let raf = 0;

    // Like the margin dots plus the footer's U: full at the sides and along the bottom, lighter in the middle
    const density = (x, y) => {
      const edge = Math.min(x, w - x);
      const side = Math.max(0, 1 - edge / REACH) ** 1.2;
      const bottom = Math.max(0, 1 - (h - y) / 220) ** 0.7;
      return Math.max(0.3, side, bottom);
    };
    let calmBox = null;
    let avoid = [];
    const calmAt = (x, y) => {
      if (!calmBox) return 0;
      const cx = (x - calmBox.x) / calmBox.rx;
      const cy = (y - calmBox.y) / calmBox.ry;
      return Math.max(0, 1 - Math.hypot(cx, cy)) ** 0.8;
    };
    const avoided = (x, y) => avoid.some((r) => x > r.l && x < r.r && y > r.t && y < r.b);

    const build = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = box.clientWidth;
      h = box.clientHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      cv.style.width = `${w}px`;
      cv.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const origin = box.getBoundingClientRect();
      const calm = document.querySelector('[data-dots-calm]')?.getBoundingClientRect();
      calmBox = calm && {
        x: calm.left - origin.left + calm.width / 2,
        y: calm.top - origin.top + calm.height / 2,
        rx: calm.width / 2 + 120,
        ry: calm.height / 2 + 80,
      };
      // Footer text stays clear, as with the footer's own dots
      avoid = [...document.querySelectorAll('[data-dots-avoid]')].flatMap((n) => {
        const range = document.createRange();
        range.selectNodeContents(n);
        return [...range.getClientRects()].map((r) => ({
          l: r.left - origin.left - 8,
          r: r.right - origin.left + 8,
          t: r.top - origin.top - 6,
          b: r.bottom - origin.top + 6,
        }));
      });
      dots = [];
      const left = (w - (Math.floor(w / STEP) - 1) * STEP) / 2;
      for (let y = STEP / 2; y < h; y += STEP)
        for (let x = left; x < w; x += STEP) {
          const seed = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
          const j = seed - Math.floor(seed);
          dots.push({ hx: x, hy: y, j, density: density(x, y), avoided: avoided(x, y) });
        }
    };

    const draw = (x, y, v) => {
      v *= 1 - calmAt(x, y) * 0.85;
      const near = Math.hypot(x - pointer.x, y - pointer.y);
      if (near < 120) v = Math.max(v, (1 - near / 120) ** 2 * 0.9);
      if (v < 0.06) return;
      ctx.fillStyle = `rgb(${cr} ${cg} ${cb} / ${0.2 + 0.75 * v})`;
      ctx.beginPath();
      ctx.arc(x, y, 0.6 + 2.4 * v, 0, Math.PI * 2);
      ctx.fill();
    };

    const frame = (now) => {
      const t = still ? 0 : now / 1000;
      ctx.clearRect(0, 0, w, h);
      [cr, cg, cb] = document.documentElement.classList.contains('dark') ? dark : light;
      for (const d of dots) {
        // A starry grid: each dot fades in and out on its own rhythm
        if (d.j > d.density + 0.35 || d.avoided) continue;
        const pulse = (0.5 + 0.5 * Math.sin(t * (0.6 + d.j * 1.4) + d.j * 40)) ** 2;
        draw(d.hx, d.hy, pulse * (0.4 + 0.6 * d.density));
      }
      if (!still) raf = requestAnimationFrame(frame);
    };

    const move = (e) => {
      const r = cv.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
    };
    const leave = () => {
      pointer.x = -1e4;
      pointer.y = -1e4;
    };

    const resize = new ResizeObserver(() => {
      build();
      if (still) frame(0);
    });
    resize.observe(box);
    window.addEventListener('pointermove', move);
    document.documentElement.addEventListener('pointerleave', leave);
    if (!still) raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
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
      <canvas ref={canvas} />
    </div>
  );
}

// The 404 drawn as dots: the glyphs are rasterized once, then each dot on a grid inside them twinkles
function DotNumber({ brandFont }) {
  const canvas = useRef(null);
  const probe = useRef(null);

  useEffect(() => {
    const cv = canvas.current;
    const ctx = cv.getContext('2d');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let dots = [];
    let W = 0;
    let H = 0;

    const build = () => {
      const size = matchMedia('(min-width: 640px)').matches ? 224 : 144;
      const step = size / 30;
      const family = getComputedStyle(probe.current).fontFamily;
      const off = document.createElement('canvas');
      const o = off.getContext('2d');
      o.font = `${size}px ${family}`;
      W = Math.ceil(o.measureText('404').width);
      H = Math.ceil(size * 0.78);
      off.width = W;
      off.height = H;
      o.font = `${size}px ${family}`;
      o.textBaseline = 'alphabetic';
      o.fillText('404', 0, H - 1);
      const px = o.getImageData(0, 0, W, H).data;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = W * dpr;
      cv.height = H * dpr;
      cv.style.width = `${W}px`;
      cv.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = [];
      const x0 = (W - Math.floor(W / step) * step) / 2;
      for (let y = step / 2; y < H; y += step)
        for (let x = x0; x < W; x += step)
          if (px[(Math.round(y) * W + Math.round(x)) * 4 + 3] > 128) dots.push({ x, y, j: hash(x, y), r: step * 0.36 });
    };

    const frame = (now) => {
      const t = still ? 0 : now / 1000;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = getComputedStyle(cv).color;
      for (const d of dots) {
        const v = 0.5 + 0.5 * Math.sin(t * (0.5 + d.j * 1.2) + d.j * 50);
        ctx.globalAlpha = 0.55 + 0.45 * v;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r * (0.75 + 0.25 * v), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (!still) raf = requestAnimationFrame(frame);
    };

    let alive = true;
    document.fonts.ready.then(() => {
      if (!alive) return;
      build();
      raf = requestAnimationFrame(frame);
    });
    const resize = () => {
      build();
      if (still) frame(0);
    };
    window.addEventListener('resize', resize);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <p className='relative'>
      <span className='sr-only'>404</span>
      <span ref={probe} aria-hidden='true' className={`${brandFont} invisible absolute`} />
      <canvas ref={canvas} aria-hidden='true' className='block h-[112px] text-brand sm:h-[175px]' />
    </p>
  );
}

const BTN_W = 236;
const BTN_H = 58;
const PAD = 28;
const GAP = 6;

// Signed distance to the button's rounded rectangle: negative inside, 0 on the edge
const edgeDistance = (x, y, r = 16) => {
  const qx = Math.abs(x - BTN_W / 2) - (BTN_W / 2 - r);
  const qy = Math.abs(y - BTN_H / 2) - (BTN_H / 2 - r);
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
};
const hash = (x, y) => {
  const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

// The button has no drawn edge: a cloud of twinkling dots, densest where the edge would be.
// Hover pulls the dots onto the edge; a click bursts them outward before leaving.
function DotCanvasButton({ brandFont }) {
  const link = useRef(null);
  const canvas = useRef(null);
  const [hover, setHover] = useState(false);
  const live = useRef({ hover: false, burst: false });

  useEffect(() => {
    const cv = canvas.current;
    const ctx = cv.getContext('2d');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const W = BTN_W + PAD * 2;
    const H = BTN_H + PAD * 2;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = W * dpr;
    cv.height = H * dpr;
    cv.style.width = `${W}px`;
    cv.style.height = `${H}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // The grid starts from the button's center and which dots exist mirrors left to right,
    // so the cloud stays balanced; each dot still twinkles on its own phase
    const cloud = [];
    const cols = Math.floor((BTN_W / 2 + PAD) / GAP);
    const rows = Math.floor((BTN_H / 2 + PAD) / GAP);
    for (let ky = -rows; ky <= rows; ky++)
      for (let kx = -cols; kx <= cols; kx++) {
        const x = BTN_W / 2 + kx * GAP;
        const y = BTN_H / 2 + ky * GAP;
        const sd = edgeDistance(x, y);
        if (hash(Math.abs(kx), ky) > Math.exp(-((sd / 8) ** 2)) * 0.9 + (sd < 0 ? 0.08 : 0)) continue;
        const nx = edgeDistance(x + 0.5, y) - edgeDistance(x - 0.5, y);
        const ny = edgeDistance(x, y + 0.5) - edgeDistance(x, y - 0.5);
        const n = Math.hypot(nx, ny) || 1;
        cloud.push({ x: x + PAD, y: y + PAD, sd, nx: nx / n, ny: ny / n, j: hash(kx, ky + 100) });
      }

    let raf = 0;
    let hoverT = 0;
    let burst = 0;
    const start = performance.now();
    let last = start;
    const state = live.current;
    state.burst = false;

    const frame = (now) => {
      const t = still ? 2 : (now - start) / 1000;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      hoverT += ((state.hover ? 1 : 0) - hoverT) * Math.min(1, dt * 8);
      if (state.burst) burst += dt;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = getComputedStyle(cv).color;
      for (const d of cloud) {
        const pull = hoverT * (Math.abs(d.sd) < 26 ? 1 : 0);
        let x = d.x - d.nx * d.sd * pull + Math.sin(t * 1.1 + d.j * 40) * 1.2 * (1 - pull);
        let y = d.y - d.ny * d.sd * pull + Math.cos(t * 0.9 + d.j * 60) * 1.2 * (1 - pull);
        const v = 0.5 + 0.5 * Math.sin(t * (0.9 + d.j * 1.8) + d.j * 50);
        const near = Math.exp(-((d.sd / 10) ** 2));
        let a = (0.15 + 0.85 * v) * (0.35 + 0.65 * near) + pull * 0.4;
        if (state.burst) {
          const bx = d.x - (PAD + BTN_W / 2);
          const by = d.y - (PAD + BTN_H / 2);
          const len = Math.hypot(bx, by) || 1;
          const go = burst * (240 + d.j * 260);
          x += (bx / len) * go;
          y += (by / len) * go;
          a *= Math.max(0, 1 - burst / 0.45);
        }
        const r = 0.7 + 1.3 * v * (0.5 + 0.5 * near) + pull * 0.4;
        if (a <= 0.02) continue;
        ctx.globalAlpha = Math.min(1, a);
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (!still || state.burst) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  const setH = (v) => {
    setHover(v);
    live.current.hover = v;
  };
  const go = (e) => {
    // New-tab clicks and reduced motion follow the link as is
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    e.preventDefault();
    live.current.burst = true;
    setTimeout(() => (window.location.href = link.current.href), 420);
  };

  return (
    <a
      ref={link}
      href='/home-draft'
      onPointerEnter={() => setH(true)}
      onPointerLeave={() => setH(false)}
      onFocus={() => setH(true)}
      onBlur={() => setH(false)}
      onClick={go}
      className='relative mt-10 inline-flex items-center justify-center rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-8 focus-visible:ring-offset-background'
      style={{ width: BTN_W, height: BTN_H }}
    >
      <canvas
        ref={canvas}
        aria-hidden='true'
        className='pointer-events-none absolute text-brand'
        style={{ left: -PAD, top: -PAD }}
      />
      <span
        className={`${brandFont} relative text-xl tracking-wide transition-colors duration-300 ${hover ? 'text-brand' : ''}`}
      >
        Make a banner
      </span>
    </a>
  );
}

export default function NotFoundDraft({ brandFont, stars }) {
  return (
    <Shell
      brandFont={brandFont}
      stars={stars}
      content={640}
      sideDots={false}
      footerDots={false}
      backdrop={<DotTwinkle />}
    >
      <main className='flex min-h-[calc(100svh-8rem)] flex-col items-center justify-center px-4 py-12 text-center'>
        <div data-dots-calm className='flex flex-col items-center'>
          <DotNumber brandFont={brandFont} />
          <h1 className={`${brandFont} mt-4 text-3xl sm:text-4xl`}>Page not found</h1>
          <DotCanvasButton brandFont={brandFont} />
        </div>
      </main>
    </Shell>
  );
}
