'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import Shell, { DraftPanel } from '../home-draft/Shell';
import { TINTS } from '../home-draft/HomeDraft';

const STEP = 26;
const REACH = 440;
const MOTIONS = ['drift', 'twinkle', 'orbit', 'waves'];

// The margin dots set in motion over the whole page. Every mode keeps the usual density (full at the
// edges, sparse in the middle), stays quiet behind the 404 so it reads, and swells under the pointer.
function DotMotion({ motion }) {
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
    let last = 0;

    const density = (x) => {
      const edge = Math.min(x, w - x);
      return Math.max(0.12, Math.max(0, 1 - edge / REACH) ** 1.2);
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
          const edge = Math.min(x, w - x);
          const life = 4 + j * 6;
          dots.push({ hx: x, hy: y, x, y, j, edge, base: Math.max(0, 1 - edge / REACH) ** 1.2, life, age: j * life });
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
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      ctx.clearRect(0, 0, w, h);
      for (const d of dots) {
        if (motion === 'drift') {
          // Each dot rides a slow, smooth flow field, then fades out and starts again from its place,
          // so the flow never piles the dots into a few streams
          if (d.j > density(d.hx) + 0.05) continue;
          d.age += dt;
          if (d.age > d.life) {
            d.age = 0;
            d.x = d.hx;
            d.y = d.hy;
          }
          const a = Math.sin(d.x * 0.004 + t * 0.15) * Math.cos(d.y * 0.005 - t * 0.12) * Math.PI * 2;
          d.x = (d.x + Math.cos(a) * 26 * dt + w) % w;
          d.y = (d.y + Math.sin(a) * 26 * dt + h) % h;
          draw(d.x, d.y, (0.35 + 0.6 * density(d.hx)) * Math.sin((Math.PI * d.age) / d.life));
        } else if (motion === 'twinkle') {
          // A starry grid: each dot fades in and out on its own rhythm
          if (d.j > density(d.hx) + 0.1) continue;
          const pulse = (0.5 + 0.5 * Math.sin(t * (0.6 + d.j * 1.4) + d.j * 40)) ** 3;
          draw(d.hx, d.hy, pulse * (0.4 + 0.6 * density(d.hx)));
        } else if (motion === 'orbit') {
          // The whole field turns slowly around the 404, inner rings faster
          if (d.j > density(d.hx) + 0.05) continue;
          const ox = w / 2;
          const oy = h * 0.4;
          const r = Math.hypot(d.hx - ox, d.hy - oy);
          const a0 = Math.atan2(d.hy - oy, d.hx - ox);
          const a = a0 + t * (0.05 + 18 / (r + 160));
          draw(ox + Math.cos(a) * r, oy + Math.sin(a) * r, 0.3 + 0.65 * d.base + 0.15);
        } else {
          const sprinkle = d.j < d.base ? d.base * (0.85 + 0.15 * Math.sin(t * 0.9 + d.j * 9)) : 0;
          const phase = d.edge * 0.013 + 0.9 * Math.sin(d.hy * 0.009 + t * 0.45) - t * 1.5;
          const crest = (0.5 + 0.5 * Math.sin(phase)) ** 9;
          const along = Math.max(0, 1 - d.edge / (w * 0.55));
          draw(d.hx, d.hy, Math.max(sprinkle, crest * (0.35 + 0.65 * along)));
        }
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
  }, [motion]);

  return (
    <div aria-hidden='true' className='pointer-events-none absolute inset-0 -z-10 opacity-90 dark:opacity-70'>
      <canvas ref={canvas} />
    </div>
  );
}

export default function NotFoundDraft({ brandFont, stars }) {
  const [motion, setMotion] = useState('drift');
  return (
    <Shell
      brandFont={brandFont}
      stars={stars}
      content={640}
      sideDots={false}
      panel={<DraftPanel rows={[['Motion', motion, setMotion, MOTIONS]]} />}
    >
      <DotMotion motion={motion} />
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
