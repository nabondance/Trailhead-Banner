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
// Seeded per dot so server and browser render the same outline
const OUTLINE = outlinePoints(BTN_W, BTN_H, 16, 9).map(([x, y], i) => {
  const r = (k) => {
    const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
    return Math.round((v - Math.floor(v)) * 100) / 100;
  };
  return { x, y, delay: -r(1) * 3, dur: 1.2 + r(2) * 1.8, jx: (r(3) - 0.5) * 3, jy: (r(4) - 0.5) * 3 };
});

function DotButton({ brandFont }) {
  return (
    <a
      href='/home-draft'
      className='group relative mt-10 inline-flex items-center justify-center'
      style={{ width: BTN_W, height: BTN_H }}
    >
      <svg
        aria-hidden='true'
        className='absolute -inset-1.5 overflow-visible text-brand'
        viewBox={`-6 -6 ${BTN_W + 12} ${BTN_H + 12}`}
      >
        {OUTLINE.map((d, i) => (
          <circle
            key={i}
            cx={d.x}
            cy={d.y}
            r='2'
            fill='currentColor'
            className='btn-dot'
            style={{
              '--delay': `${d.delay}s`,
              '--dur': `${d.dur}s`,
              '--jx': `${d.jx}px`,
              '--jy': `${d.jy}px`,
            }}
          />
        ))}
      </svg>
      <span className={`${brandFont} relative text-xl tracking-wide transition group-hover:text-brand`}>
        Make a banner
      </span>
    </a>
  );
}

function Cta({ kind, brandFont }) {
  if (kind === 'dots') return <DotButton brandFont={brandFont} />;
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
  const [cta, setCta] = useState('dots');
  return (
    <Shell
      brandFont={brandFont}
      stars={stars}
      content={640}
      sideDots={false}
      footerDots={false}
      backdrop={<DotTwinkle />}
      panel={<DraftPanel rows={[['Button', cta, setCta, ['dots', 'primary', 'logo', 'preview']]]} />}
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
