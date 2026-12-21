'use client';

import { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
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

    const density = (x) => {
      const edge = Math.min(x, w - x);
      return Math.max(0.3, Math.max(0, 1 - edge / REACH) ** 1.2);
    };
    const calmAt = (x, y) => {
      const cx = (x - w / 2) / Math.min(360, w * 0.42);
      const cy = (y - h * 0.4) / (h * 0.3);
      return Math.max(0, 1 - Math.hypot(cx, cy)) ** 0.8;
    };

    const build = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = box.clientWidth;
      h = box.clientHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      cv.style.width = `${w}px`;
      cv.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = [];
      for (let y = STEP / 2; y < h; y += STEP)
        for (let x = STEP / 2; x < w; x += STEP) {
          const seed = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
          const j = seed - Math.floor(seed);
          dots.push({ hx: x, hy: y, j });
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
        if (d.j > density(d.hx) + 0.35) continue;
        const pulse = (0.5 + 0.5 * Math.sin(t * (0.6 + d.j * 1.4) + d.j * 40)) ** 2;
        draw(d.hx, d.hy, pulse * (0.4 + 0.6 * density(d.hx)));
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
    <div aria-hidden='true' className='pointer-events-none absolute inset-0 -z-10 opacity-90 dark:opacity-70'>
      <canvas ref={canvas} />
    </div>
  );
}

export default function NotFoundDraft({ brandFont, stars }) {
  return (
    <Shell brandFont={brandFont} stars={stars} content={640} sideDots={false}>
      <DotTwinkle />
      <main className='mx-auto flex w-full max-w-2xl flex-col items-center px-4 pt-16 text-center sm:pt-24'>
        <p
          className={`${brandFont} bg-gradient-to-r from-brand to-primary bg-clip-text text-[9rem] leading-none text-transparent sm:text-[14rem]`}
        >
          404
        </p>
        <h1 className={`${brandFont} mt-4 text-3xl sm:text-4xl`}>This trail doesn&apos;t exist</h1>
        <Button
          size='lg'
          className='mt-8 h-11 px-6 font-semibold'
          nativeButton={false}
          render={<a href='/home-draft' />}
        >
          Make a banner
        </Button>
      </main>
    </Shell>
  );
}
