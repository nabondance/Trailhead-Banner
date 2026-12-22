'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

// SVG data URLs cannot read CSS variables: this is --logo
const LOGO = '#8a00c4';
const STEP = 26;
const SIDE_REACH = 440;
// A whole number of rows: anchored to the bottom, the last page row sits 13px above the footer border
// and the footer's first row 13px below it, so the grid runs on across the border
const TILE_HEIGHT = STEP * 154;
const TILE_WIDTH = 520;

// Seeded so the server and the browser draw the same dots
function makeSideDots(seed) {
  let a = seed;
  const rand = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const dots = [];
  for (let y = 13; y < TILE_HEIGHT; y += STEP) {
    // Each row gets its own curve, so the shrink is not the same ruler on every line
    const sizeCurve = 0.45 + rand() * 0.6;
    const fadeCurve = 0.6 + rand() * 0.8;
    for (let x = 13; x < SIDE_REACH + 80; x += STEP) {
      const t = Math.max(0, 1 - x / SIDE_REACH);
      if (rand() >= t ** 1.2) continue;
      dots.push([x, y, 0.5 + 1.6 * t ** sizeCurve, 0.25 + 0.75 * t ** fadeCurve]);
    }
  }
  return dots;
}

const tile = (dots) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${TILE_WIDTH}" height="${TILE_HEIGHT}">${dots
      .map(
        ([x, y, r, o]) =>
          `<circle cx="${x}" cy="${y}" r="${r.toFixed(2)}" fill="${LOGO}" fill-opacity="${o.toFixed(2)}"/>`
      )
      .join('')}</svg>`
  )}")`;

/**
 * Dots in the free margins beside the content column (`content`, its width in px). Render it inside the
 * shell's content area: it fills it, and a page that grows keeps dots all the way up (repeating tile).
 */
export function SideDots({ content }) {
  const tiles = useMemo(() => [tile(makeSideDots(7)), tile(makeSideDots(42))], []);
  return (
    <div
      aria-hidden='true'
      className='dots-mask pointer-events-none absolute inset-0 -z-10 overflow-hidden opacity-90 max-sm:hidden dark:opacity-60'
      style={{ '--content-half': `${content / 2}px` }}
    >
      {[
        [tiles[0], 'left-0'],
        [tiles[1], 'right-0 -scale-x-100'],
      ].map(([image, side]) => (
        <div
          key={side}
          className={`absolute inset-y-0 ${side}`}
          style={{
            width: TILE_WIDTH,
            backgroundImage: image,
            backgroundSize: `${TILE_WIDTH}px ${TILE_HEIGHT}px`,
            backgroundRepeat: 'repeat-y',
            backgroundPosition: 'left bottom',
          }}
        />
      ))}
    </div>
  );
}

// Stable per-dot randomness: a resize must not reshuffle the dots
const hash = (...n) => {
  let h = 2166136261;
  for (const v of n) h = Math.imul(h ^ v, 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
};

const U_SIDE_REACH = 760;
const U_BOTTOM_REACH = 140;

// The side bands run down and join along the bottom edge, under the copyright line. Columns keep the
// page grid (13px + 26px steps from each edge, mirrored on the right) so they line up with the page dots
function makeUDots(width, height, contentHalf, avoid) {
  const margin = width / 2 - contentHalf;
  const cols = [];
  for (let k = 0; 13 + STEP * k < width / 2; k++) cols.push([13 + STEP * k, k, 0]);
  for (let k = 0; width - 13 - STEP * k > width / 2; k++) cols.push([width - 13 - STEP * k, k, 1]);
  const lastLeft = cols.filter((c) => c[2] === 0).at(-1)?.[0] ?? 0;
  const dots = [];
  for (let y = 13, row = 0; y < height; y += STEP, row++) {
    const sizeCurve = 0.45 + hash(row, 7) * 0.6;
    const fadeCurve = 0.6 + hash(row, 9) * 0.8;
    for (const [x, k, side] of cols) {
      // Where the two mirrored grids meet in the middle, drop a right column that would crowd the left one
      if (side === 1 && x - lastLeft < 18) continue;
      const fromEdge = 13 + STEP * k;
      const sideFade = Math.min(1, Math.max(0, (margin - 16 - fromEdge) / 96));
      const sideT = Math.max(0, 1 - fromEdge / U_SIDE_REACH) * sideFade;
      const bottomT = Math.max(0, 1 - (height - y) / U_BOTTOM_REACH) ** 0.7;
      const t = Math.max(sideT, bottomT);
      if (hash(k, row, side) >= t ** 1.2) continue;
      if (avoid.some(([l, tp, r, b]) => x > l - 8 && x < r + 8 && y > tp - 6 && y < b + 6)) continue;
      dots.push([x, y, 0.5 + 1.6 * t ** sizeCurve, 0.25 + 0.75 * t ** fadeCurve]);
    }
  }
  return dots;
}

/** The footer's U of dots. Text marked `data-dots-avoid` in the footer never gets a dot on a word. */
export function FooterDots({ content }) {
  const ref = useRef(null);
  const [size, setSize] = useState(null);
  useEffect(() => {
    const el = ref.current;
    const measure = () => {
      const box = el.getBoundingClientRect();
      const avoid = [...el.parentElement.querySelectorAll('[data-dots-avoid]')].flatMap((node) => {
        const range = document.createRange();
        range.selectNodeContents(node);
        return [...range.getClientRects()].map((r) => [
          r.left - box.left,
          r.top - box.top,
          r.right - box.left,
          r.bottom - box.top,
        ]);
      });
      setSize([el.clientWidth, el.clientHeight, avoid]);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const dots = size ? makeUDots(size[0], size[1], content / 2, size[2]) : [];
  return (
    <div
      ref={ref}
      aria-hidden='true'
      className='pointer-events-none absolute inset-0 -z-10 overflow-hidden opacity-90 max-sm:hidden dark:opacity-60'
    >
      {size && (
        <svg className='absolute inset-0' width={size[0]} height={size[1]}>
          {dots.map(([x, y, r, o]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={LOGO} fillOpacity={o} />
          ))}
        </svg>
      )}
    </div>
  );
}
