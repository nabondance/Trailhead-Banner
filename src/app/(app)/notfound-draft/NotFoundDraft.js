'use client';

import { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import Shell from '../home-draft/Shell';
import { TINTS } from '../home-draft/HomeDraft';

const STEP = 26;
const REACH = 440;

// The margin dots, set loose: their usual sprinkle at the edges, plus waves that roll in from both
// sides and wash over the center. Dots stay small behind the 404 so it reads, and swell under the pointer.
function DotTide() {
  const canvas = useRef(null);

  useEffect(() => {
    const cv = canvas.current;
    const box = cv.parentElement;
    const ctx = cv.getContext('2d');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const n = parseInt(TINTS.purple.slice(1), 16);
    const [cr, cg, cb] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    const pointer = { x: -1e4, y: -1e4 };
    let w = 0;
    let h = 0;
    let dots = [];
    let raf = 0;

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
          const edge = Math.min(x, w - x);
          // Same falloff as the static margin dots
          const base = Math.max(0, 1 - edge / REACH) ** 1.2;
          const seed = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
          // Behind the 404 and its title the tide stays low
          const cx = (x - w / 2) / Math.min(360, w * 0.42);
          const cy = (y - h * 0.4) / (h * 0.3);
          const calm = Math.max(0, 1 - Math.hypot(cx, cy)) ** 0.8;
          dots.push({ x, y, edge, base, jitter: seed - Math.floor(seed), calm });
        }
    };

    const frame = (now) => {
      const t = still ? 0 : now / 1000;
      ctx.clearRect(0, 0, w, h);
      for (const d of dots) {
        // Edges: the usual sprinkle (random presence, bigger near the edge)
        const sprinkle = d.jitter < d.base ? d.base * (0.85 + 0.15 * Math.sin(t * 0.9 + d.jitter * 9)) : 0;
        // Crests rolling in from both sides; the front bends with y so it reads as water, not stripes
        const phase = d.edge * 0.013 + 0.9 * Math.sin(d.y * 0.009 + t * 0.45) - t * 1.5;
        const crest = (0.5 + 0.5 * Math.sin(phase)) ** 9;
        const along = Math.max(0, 1 - d.edge / (w * 0.55));
        let v = Math.max(sprinkle, crest * (0.35 + 0.65 * along));
        v *= 1 - d.calm * 0.85;
        const near = Math.hypot(d.x - pointer.x, d.y - pointer.y);
        if (near < 120) v = Math.max(v, (1 - near / 120) ** 2 * 0.9);
        if (v < 0.06) continue;
        ctx.fillStyle = `rgb(${cr} ${cg} ${cb} / ${0.2 + 0.75 * v})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, 0.6 + 2.4 * v, 0, Math.PI * 2);
        ctx.fill();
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
      <DotTide />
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
