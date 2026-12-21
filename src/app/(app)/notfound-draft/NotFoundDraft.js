'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Shell, { DraftPanel } from '../home-draft/Shell';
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
      for (let y = STEP / 2; y < h; y += STEP)
        for (let x = STEP / 2; x < w; x += STEP) {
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

// Points along a rounded rectangle, every `gap` px, for the dotted button outline
function outlinePoints(w, h, r, gap) {
  const pts = [];
  const add = (x, y) => pts.push([Math.round(x * 10) / 10, Math.round(y * 10) / 10]);
  const line = (x1, y1, x2, y2) => {
    const n = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / gap));
    for (let i = 0; i < n; i++) add(x1 + ((x2 - x1) * i) / n, y1 + ((y2 - y1) * i) / n);
  };
  const arc = (cx, cy, a0) => {
    const n = Math.max(1, Math.round((Math.PI * r) / 2 / gap));
    for (let i = 0; i < n; i++) {
      const a = a0 + ((Math.PI / 2) * i) / n;
      add(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
  };
  line(r, 0, w - r, 0);
  arc(w - r, r, -Math.PI / 2);
  line(w, r, w, h - r);
  arc(w - r, h - r, 0);
  line(w - r, h, r, h);
  arc(r, h - r, Math.PI / 2);
  line(0, h - r, 0, r);
  arc(r, r, Math.PI);
  return pts;
}

const BTN_W = 236;
const BTN_H = 58;

const PAD = 28;
const insideRounded = (x, y, w, h, r) => {
  const cx = Math.min(Math.max(x, r), w - r);
  const cy = Math.min(Math.max(y, r), h - r);
  return Math.hypot(x - cx, y - cy) <= r;
};

// The dotted button on a canvas, so the dots can travel, fill and burst.
// twinkle: dots come and go; march: comets run around the outline; halftone: a dot fill rises from the
// edges and fills the button on hover; gather: the dots fly in and assemble, a ripple runs on hover.
// Every mode bursts its dots outward on click before leaving.
function DotCanvasButton({ brandFont, mode }) {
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

    const rim = outlinePoints(BTN_W, BTN_H, 16, 9).map(([x, y], i, all) => {
      const seed = Math.sin(i * 12.9898) * 43758.5453;
      const j = seed - Math.floor(seed);
      const a = j * Math.PI * 2;
      const far = 120 + j * 260;
      return {
        x: x + PAD,
        y: y + PAD,
        u: i / all.length,
        j,
        sx: Math.cos(a) * far,
        sy: Math.sin(a) * far,
        vx: 0,
        vy: 0,
      };
    });
    const fill = [];
    for (let y = 9; y < BTN_H - 4; y += 9)
      for (let x = 9; x < BTN_W - 4; x += 9)
        if (insideRounded(x, y, BTN_W, BTN_H, 16)) {
          const edge = Math.min(x, y, BTN_W - x, BTN_H - y);
          fill.push({ x: x + PAD, y: y + PAD, edge, j: (Math.sin(x * 7.1 + y * 3.3) * 999) % 1 });
        }

    // cloud: dots scattered around where the edge would be, densest on it; hover pulls them onto it
    const sdf = (x, y) => {
      const qx = Math.abs(x - BTN_W / 2) - (BTN_W / 2 - 16);
      const qy = Math.abs(y - BTN_H / 2) - (BTN_H / 2 - 16);
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - 16;
    };
    const cloud = [];
    if (mode === 'cloud')
      for (let y = -PAD + 3; y < BTN_H + PAD; y += 6)
        for (let x = -PAD + 3; x < BTN_W + PAD; x += 6) {
          const sd = sdf(x, y);
          const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
          const j = v - Math.floor(v);
          const inner = sd < 0 ? 0.08 : 0;
          if (j > Math.exp(-((sd / 8) ** 2)) * 0.9 + inner) continue;
          const nx = sdf(x + 0.5, y) - sdf(x - 0.5, y);
          const ny = sdf(x, y + 0.5) - sdf(x, y - 0.5);
          const n = Math.hypot(nx, ny) || 1;
          cloud.push({ x: x + PAD, y: y + PAD, sd, nx: nx / n, ny: ny / n, j });
        }

    let raf = 0;
    let hoverT = 0;
    let burst = 0;
    const start = performance.now();
    let last = start;
    const state = live.current;
    state.burst = false;

    const dot = (x, y, r, a) => {
      if (a <= 0.02 || r <= 0.1) return;
      ctx.globalAlpha = Math.min(1, a);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    };

    const frame = (now) => {
      const t = still ? 2 : (now - start) / 1000;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      hoverT += ((state.hover ? 1 : 0) - hoverT) * Math.min(1, dt * 8);
      if (state.burst) burst += dt;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = getComputedStyle(cv).color;

      if (mode === 'halftone') {
        // Idle: a dot fringe along the edges. Hover: the fill rises to the middle and the dots grow
        // until they nearly touch, so the white label reads on an almost solid button
        const reach = 7 + hoverT * 40;
        for (const d of fill) {
          const k = Math.min(1, Math.max(0, 1 - d.edge / reach) + hoverT * 0.6);
          const shimmer = 0.9 + 0.1 * Math.sin(t * 3 + d.j * 20);
          dot(d.x, d.y, (0.6 + 2.6 * k + hoverT * 2.4 * k) * shimmer, 0.25 + 0.75 * k);
        }
      }

      for (const d of cloud) {
        const pull = hoverT * (Math.abs(d.sd) < 26 ? 1 : 0);
        let x = d.x - d.nx * d.sd * pull + Math.sin(t * 1.1 + d.j * 40) * 1.2 * (1 - pull);
        let y = d.y - d.ny * d.sd * pull + Math.cos(t * 0.9 + d.j * 60) * 1.2 * (1 - pull);
        const v = 0.5 + 0.5 * Math.sin(t * (0.9 + d.j * 1.8) + d.j * 50);
        const near = Math.exp(-((d.sd / 10) ** 2));
        let a = (0.15 + 0.85 * v) * (0.35 + 0.65 * near);
        if (state.burst) {
          const bx = d.x - (PAD + BTN_W / 2);
          const by = d.y - (PAD + BTN_H / 2);
          const len = Math.hypot(bx, by) || 1;
          const go = burst * (240 + d.j * 260);
          x += (bx / len) * go;
          y += (by / len) * go;
          a *= Math.max(0, 1 - burst / 0.45);
        }
        dot(x, y, 0.7 + 1.3 * v * (0.5 + 0.5 * near) + pull * 0.4, a + pull * 0.4);
      }

      for (const d of mode === 'cloud' ? [] : rim) {
        let x = d.x;
        let y = d.y;
        let r = 2;
        let a = 1;
        if (mode === 'twinkle') {
          const speed = 1 + hoverT * 3;
          const v = 0.5 + 0.5 * Math.sin(t * (1.2 + d.j * 1.6) * speed + d.j * 40);
          a = 0.12 + 0.88 * v;
          r = 1.1 + 1.2 * v;
          x += Math.sin(t * 1.3 + d.j * 30) * 1.5;
          y += Math.cos(t * 1.1 + d.j * 50) * 1.5;
        } else if (mode === 'march') {
          const heads = hoverT > 0.5 ? 4 : 2;
          const speed = 0.18 + hoverT * 0.35;
          let v = 0;
          for (let k = 0; k < heads; k++) {
            const head = (t * speed + k / heads) % 1;
            const behind = (head - d.u + 1) % 1;
            v = Math.max(v, Math.exp(-behind * 22));
          }
          a = 0.15 + 0.85 * v;
          r = 1.1 + 1.6 * v;
        } else if (mode === 'halftone') {
          a = 0.9;
          r = 1.8;
        } else {
          // gather: fly in with a stagger, then a ripple runs around the outline on hover
          const p = Math.min(1, Math.max(0, (t - d.j * 0.6) / 1.1));
          const ease = 1 - (1 - p) ** 3;
          x += d.sx * (1 - ease);
          y += d.sy * (1 - ease);
          const ripple = hoverT * Math.max(0, Math.sin((d.u - t * 0.9) * Math.PI * 6)) ** 4;
          const nx = (d.x - (PAD + BTN_W / 2)) / (BTN_W / 2);
          const ny = (d.y - (PAD + BTN_H / 2)) / (BTN_H / 2);
          const len = Math.hypot(nx, ny) || 1;
          x += (nx / len) * ripple * 5;
          y += (ny / len) * ripple * 5;
          a = 0.3 + 0.7 * ease;
          r = 1.6 + ripple * 1.2 + 0.3 * Math.sin(t * 2 + d.j * 30);
        }
        if (state.burst) {
          const nx = d.x - (PAD + BTN_W / 2);
          const ny = d.y - (PAD + BTN_H / 2);
          const len = Math.hypot(nx, ny) || 1;
          const go = burst * (240 + d.j * 260);
          x += (nx / len) * go;
          y += (ny / len) * go;
          a *= Math.max(0, 1 - burst / 0.45);
        }
        dot(x, y, r, a);
      }
      ctx.globalAlpha = 1;
      if (!still || state.burst) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [mode]);

  const setH = (v) => {
    setHover(v);
    live.current.hover = v;
  };
  const go = (e) => {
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
      className='relative mt-10 inline-flex items-center justify-center outline-none'
      style={{ width: BTN_W, height: BTN_H }}
    >
      <canvas
        ref={canvas}
        aria-hidden='true'
        className='pointer-events-none absolute text-brand'
        style={{ left: -PAD, top: -PAD }}
      />
      <span
        className={`${brandFont} relative text-xl tracking-wide transition-colors duration-300 ${
          hover && mode === 'halftone' ? 'text-white' : hover ? 'text-brand' : ''
        }`}
      >
        Make a banner
      </span>
    </a>
  );
}

function Cta({ kind, brandFont }) {
  if (['cloud', 'twinkle', 'march', 'halftone', 'gather'].includes(kind))
    return <DotCanvasButton key={kind} brandFont={brandFont} mode={kind} />;
  if (kind === 'preview')
    return (
      <a
        href='/home-draft'
        className='group relative mt-10 block w-full max-w-md overflow-hidden rounded-xl border bg-card shadow-sm transition hover:-translate-y-0.5 hover:border-primary hover:shadow-md'
      >
        <Image
          src='/assets/examples/default.webp'
          alt=''
          width={792}
          height={198}
          className='aspect-[4/1] w-full object-cover'
        />
        <span className='flex items-center justify-between px-4 py-3 text-sm font-semibold'>
          Make yours
          <ArrowRight className='size-4 transition group-hover:translate-x-0.5' />
        </span>
      </a>
    );
  return (
    <Button
      size='lg'
      className='group mt-10 h-12 px-7 text-base font-semibold'
      nativeButton={false}
      render={<a href='/home-draft' />}
    >
      {kind === 'logo' && (
        <Image src='/assets/logos/trailhead-banner-logo.svg' alt='' width={24} height={24} className='-ml-1 size-6' />
      )}
      Make a banner
      {kind === 'primary' && <ArrowRight className='transition group-hover:translate-x-0.5' />}
    </Button>
  );
}

export default function NotFoundDraft({ brandFont, stars }) {
  const [cta, setCta] = useState('cloud');
  return (
    <Shell
      brandFont={brandFont}
      stars={stars}
      content={640}
      sideDots={false}
      footerDots={false}
      backdrop={<DotTwinkle />}
      panel={
        <DraftPanel rows={[['Button', cta, setCta, ['cloud', 'twinkle', 'march', 'halftone', 'gather', 'preview']]]} />
      }
    >
      <main
        data-dots-calm
        className='mx-auto flex w-full max-w-2xl flex-col items-center px-4 pt-16 text-center sm:pt-24'
      >
        <p
          className={`${brandFont} bg-gradient-to-r from-brand to-primary bg-clip-text text-[9rem] leading-none text-transparent sm:text-[14rem]`}
        >
          404
        </p>
        <h1 className={`${brandFont} mt-4 text-3xl sm:text-4xl`}>Page not found</h1>
        <Cta kind={cta} brandFont={brandFont} />
      </main>
    </Shell>
  );
}
