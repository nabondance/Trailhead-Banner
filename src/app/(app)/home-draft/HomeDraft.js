'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useTheme } from 'next-themes';
import { ChevronDown, Download, Heart, Moon, SlidersHorizontal, Star, Sun } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import sponsors from '@/data/sponsors.json';
import Customize from './Customize';
import CountLine from './CountLine';
import GeneratorsMenu from './GeneratorsMenu';
import {
  ANNOUNCEMENTS,
  AnnouncementBar,
  AnnouncementCard,
  AnnouncementChip,
  FIELD_STATES,
  FieldMessage,
  GenError,
  Loading,
  Maintenance,
  Warnings,
} from './States';
import { Spinner } from '@/components/ui/spinner';
import BannerReveal from '@/components/BannerReveal';
import { MobileHeaderActions, MobileSubnav } from './MobileNav';
import { SaveButtons, USERNAME_FIELD, useScrollOnPhone, ZoomOnPhone } from './Phone';
import { TOPO } from './topo';
import { TOPO_PEAKS, TOPO_SIDES, TOPO_WAVES } from './topo2';

const BANNER = '/assets/examples/default.webp';

function Result({ variant, extra, save }) {
  const [tutorial, setTutorial] = useState(variant === 'a');
  return (
    <section className='mt-10'>
      <ZoomOnPhone src={BANNER} title='Your LinkedIn banner'>
        <BannerReveal>
          <Image
            src={BANNER}
            alt='Generated banner'
            width={1584}
            height={396}
            className='generated-image w-full'
            priority
          />
        </BannerReveal>
      </ZoomOnPhone>
      {variant === 'a' ? (
        <div className='mt-4 flex justify-center'>
          <Button>
            <Download /> Download banner
          </Button>
        </div>
      ) : (
        <SaveButtons src={BANNER} fileName='trailhead-banner-nabondance.png' mode={save}>
          <button
            type='button'
            onClick={() => setTutorial(!tutorial)}
            className='ml-auto text-sm text-primary underline underline-offset-4 max-sm:min-h-11'
          >
            How to set it on LinkedIn
          </button>
        </SaveButtons>
      )}
      {extra}
      {tutorial && (
        <ol className='mt-4 list-decimal space-y-1 rounded-lg border p-4 pl-8 text-left text-sm'>
          <li>Log in to your LinkedIn account.</li>
          <li>Go to your profile.</li>
          <li>Click the pencil icon on the banner image.</li>
          <li>Click "Change photo" and upload the banner.</li>
          <li>Click "Save".</li>
        </ol>
      )}
      {variant === 'b' && (
        <p className='mt-6 text-sm text-muted-foreground'>
          <Link href='#' className='text-primary underline underline-offset-4'>
            Sign in
          </Link>{' '}
          to keep this setup for next time.
        </p>
      )}
    </section>
  );
}

// Inverted corner so the tab looks cut out of the card
const notch = (pos) =>
  `pointer-events-none absolute size-4 ${pos} bg-[radial-gradient(circle_at_100%_100%,transparent_15.5px,var(--background)_16px)]`;

// The image fills the card; "Powered by" is a tab in the page background color
export function PoweredByCard({ s, className = '' }) {
  return (
    <a
      href={s.url}
      target='_blank'
      rel='noopener noreferrer'
      className={`relative block aspect-[3/1] overflow-hidden rounded-2xl rounded-tl-none bg-white sm:aspect-[4/1] hover:ring-2 hover:ring-primary ${className}`}
    >
      <Image src={s.image} alt={s.name} fill className='object-cover' unoptimized />
      <span className='absolute -top-px -left-px rounded-br-2xl bg-background pt-[7px] pr-4 pb-1.5 pl-[5px] text-left text-[11px] font-medium tracking-widest text-muted-foreground uppercase'>
        Powered by
        <span className={notch('top-0 -right-4')} />
        <span className={notch('-bottom-4 left-0')} />
      </span>
    </a>
  );
}

function Sponsors() {
  const poweredBy = sponsors.filter((s) => s.tier === 'powered_by');
  const backers = sponsors.filter((s) => s.tier === 'sponsor');
  return (
    <section className='mx-auto mt-20 max-w-3xl px-4 text-center'>
      <h2 className='text-xl font-semibold'>Sponsors</h2>
      {poweredBy.map((s) => (
        <PoweredByCard key={s.name} s={s} className='mt-6' />
      ))}
      {backers.length > 0 && (
        <div className='mt-6'>
          <div className='flex flex-wrap justify-center gap-2'>
            {backers.map((s) => (
              <a
                key={s.name}
                href={s.url}
                target='_blank'
                rel='noopener noreferrer'
                className='flex items-center gap-2 rounded-full border py-1 pr-3 pl-1 text-sm max-sm:min-h-11 max-sm:pr-4 max-sm:pl-2.5'
              >
                <Image src={s.image} alt='' width={24} height={24} className='rounded-full' unoptimized /> {s.name}
              </a>
            ))}
            <a
              href='https://github.com/sponsors/nabondance'
              target='_blank'
              rel='noopener noreferrer'
              className='flex items-center gap-1.5 rounded-full border border-dashed py-1 pr-3 pl-2 text-sm max-sm:min-h-11 max-sm:px-4 text-muted-foreground hover:border-primary hover:text-foreground'
            >
              <Heart className='size-3.5' /> Your name here
            </a>
          </div>
        </div>
      )}
    </section>
  );
}

const MTITLE = { '5xl': 'text-5xl', '4xl': 'text-4xl', '3xl': 'text-3xl' };

const FONTS = {
  arial: 'Arial, Helvetica, sans-serif',
  inter: 'var(--font-inter), sans-serif',
  geist: 'var(--font-geist), sans-serif',
  plex: 'var(--font-plex), sans-serif',
};

export const GitHubMark = (props) => (
  <svg viewBox='0 0 16 16' fill='currentColor' aria-hidden='true' {...props}>
    <path d='M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z' />
  </svg>
);

export function StarButton({ stars }) {
  return (
    <a
      href='https://github.com/nabondance/trailhead-banner'
      target='_blank'
      rel='noopener noreferrer'
      className='group inline-flex items-stretch overflow-hidden rounded-full border bg-card text-sm shadow-xs transition hover:-translate-y-px hover:border-[var(--tint)] hover:shadow-md'
    >
      <span className='flex items-center gap-2 py-1.5 pr-3 pl-3 max-sm:min-h-11'>
        <GitHubMark className='size-4' />
        <span className='font-medium'>Star on GitHub</span>
      </span>
      {stars != null && (
        <span className='flex items-center gap-1 border-l bg-muted/60 px-3 tabular-nums'>
          <Star className='size-3.5 text-[var(--tint)] transition group-hover:scale-110 group-hover:fill-[var(--tint)]' />
          {stars}
        </span>
      )}
    </a>
  );
}

export const TINTS = {
  orange: '#ff6600',
  mint: '#3fb68b',
  sun: '#ffb020',
  coral: '#ff7a59',
  purple: '#8a00c4',
  violet: '#9b51e0',
};

const TopoLines = ({
  data,
  color,
  viewBox,
  className,
  style,
  preserve = 'xMidYMid slice',
  strong = 0.6,
  soft = 0.3,
}) => (
  <svg
    aria-hidden='true'
    className={`pointer-events-none absolute -z-10 ${className}`}
    style={style}
    viewBox={viewBox}
    preserveAspectRatio={preserve}
  >
    {data.map((l, i) => (
      <path
        key={i}
        d={l.d}
        fill='none'
        stroke={color}
        strokeOpacity={l.index ? strong : soft}
        strokeWidth={l.index ? 1.5 : 1}
        strokeLinecap='round'
      />
    ))}
  </svg>
);

const SIDE_MASK = {
  maskImage:
    'linear-gradient(to right, black, transparent 30%, transparent 70%, black), linear-gradient(to bottom, transparent, black 10%, black 85%, transparent)',
  maskComposite: 'intersect',
  WebkitMaskImage:
    'linear-gradient(to right, black, transparent 30%, transparent 70%, black), linear-gradient(to bottom, transparent, black 10%, black 85%, transparent)',
  WebkitMaskComposite: 'source-in',
};

// Seeded so server and client render the same dots
function makeSideDots(seed, mode, reach = 440, height = 2400) {
  let a = seed;
  const rand = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const cell = 140;
  const grid = Array.from({ length: 30 }, () => Array.from({ length: 6 }, () => rand() - 0.5));
  const noise = (x, y) => {
    const gx = x / cell,
      gy = y / cell,
      x0 = Math.floor(gx),
      y0 = Math.floor(gy),
      fx = gx - x0,
      fy = gy - y0;
    const sm = (t) => t * t * (3 - 2 * t);
    const v = (i, j) => grid[j % 30][i % 6];
    const top = v(x0, y0) + (v(x0 + 1, y0) - v(x0, y0)) * sm(fx);
    const bot = v(x0, y0 + 1) + (v(x0 + 1, y0 + 1) - v(x0, y0 + 1)) * sm(fx);
    return top + (bot - top) * sm(fy);
  };
  const dots = [];
  for (let y = 13; y < height; y += 26) {
    // Each row gets its own curve, so the shrink is not the same ruler on every line
    const sizeCurve = 0.45 + rand() * 0.6;
    const fadeCurve = 0.6 + rand() * 0.8;
    for (let x = 13; x < reach + 80; x += 26) {
      const base = Math.max(0, 1 - x / reach) ** 1.2;
      if (mode === 'halftone') {
        if (base > 0.04) dots.push([x, y, 0.35 + 1.9 * base, 1]);
        continue;
      }
      const prob = mode === 'sprinkle' ? base : base + noise(x, y) * (mode === 'dissolve' ? 0.9 : 0.45);
      if (rand() >= prob) continue;
      if (mode === 'sprinkle') {
        const t = Math.max(0, 1 - x / reach);
        dots.push([x, y, 0.5 + 1.6 * t ** sizeCurve, 0.25 + 0.75 * t ** fadeCurve]);
      } else dots.push([x, y, 0.7 + 1.5 * Math.min(1, Math.max(0, prob)), 1]);
    }
  }
  return dots;
}

const DOT_MODES = ['halftone', 'sprinkle', 'dissolve-soft', 'dissolve'];
// A multiple of the 26px step: anchored to the bottom, the last page row sits 13px above the footer border
// and the footer's first row 13px below it, so the grid runs on across the border
const PAGE_DOTS_HEIGHT = 26 * 154;
const SIDE_DOTS = Object.fromEntries(
  DOT_MODES.map((m) => [m, [makeSideDots(7, m, 440, PAGE_DOTS_HEIGHT), makeSideDots(42, m, 440, PAGE_DOTS_HEIGHT)]])
);
const FOOTER_DOTS = Object.fromEntries(DOT_MODES.map((m) => [m, [makeSideDots(11, m, 760), makeSideDots(58, m, 760)]]));

// Dots live in the free margins only: the mask (palettes.css) fades them out 16px before the content
// column (content = its width in px), so they never run behind text, whatever the screen width
// A repeating background, not one fixed-height SVG: a page that grows (e.g. "Show older releases")
// keeps dots all the way up. The tile is a whole number of 26px rows, so the grid runs on seamlessly.
const dotsTile = (dots, color, width, height) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${dots
      .map(
        ([x, y, r, o]) =>
          `<circle cx="${x}" cy="${y}" r="${r.toFixed(2)}" fill="${color}" fill-opacity="${o.toFixed(2)}"/>`
      )
      .join('')}</svg>`
  )}")`;

export const SideDots = ({ color, mode, footer = false, content = 1024 }) => {
  const width = footer ? 840 : 520;
  const height = footer ? 2400 : PAGE_DOTS_HEIGHT;
  const tiles = useMemo(
    () => (footer ? FOOTER_DOTS : SIDE_DOTS)[mode].map((dots) => dotsTile(dots, color, width, height)),
    [footer, mode, color, width, height]
  );
  return (
    <div
      aria-hidden='true'
      className={`pointer-events-none absolute inset-0 -z-10 overflow-hidden opacity-90 max-sm:hidden dark:opacity-60 ${
        footer ? 'dots-mask-footer' : 'dots-mask'
      }`}
      style={{ '--content-half': `${(footer ? 1024 : content) / 2}px` }}
    >
      {[
        [tiles[0], 'left-0'],
        [tiles[1], 'right-0 -scale-x-100'],
      ].map(([tile, pos]) => (
        <div
          key={pos}
          className={`absolute inset-y-0 ${pos}`}
          style={{
            width,
            backgroundImage: tile,
            backgroundSize: `${width}px ${height}px`,
            backgroundRepeat: footer ? 'no-repeat' : 'repeat-y',
            backgroundPosition: footer ? 'left top' : 'left bottom',
          }}
        />
      ))}
    </div>
  );
};

// Stable per-dot randomness: a resize must not reshuffle the dots
const hash = (...n) => {
  let h = 2166136261;
  for (const v of n) h = Math.imul(h ^ v, 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
};

const U_SIDE_REACH = 760;
const U_BOTTOM_REACH = 140;

// Footer dots as a U: the side bands run down and join along the bottom edge, under the copyright line.
// Columns keep the page grid (13px + 26px steps from each edge, mirrored on the right) so they line up
// with the page dots above the border; the side bands fade out 16px before the content column.
function makeUDots(width, height, contentHalf, avoid = []) {
  const margin = width / 2 - contentHalf;
  const cols = [];
  for (let k = 0; 13 + 26 * k < width / 2; k++) cols.push([13 + 26 * k, k, 0]);
  for (let k = 0; width - 13 - 26 * k > width / 2; k++) {
    cols.push([width - 13 - 26 * k, k, 1]);
  }
  const lastLeft = cols.filter((c) => c[2] === 0).at(-1)?.[0] ?? 0;
  const dots = [];
  for (let y = 13, row = 0; y < height; y += 26, row++) {
    const sizeCurve = 0.45 + hash(row, 7) * 0.6;
    const fadeCurve = 0.6 + hash(row, 9) * 0.8;
    for (const [x, k, side] of cols) {
      // Where the two mirrored grids meet in the middle, drop a right column that would crowd the left one
      if (side === 1 && x - lastLeft < 18) continue;
      const fromEdge = 13 + 26 * k;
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

export function FooterDots({ color, content = 1024 }) {
  const ref = useRef(null);
  const [size, setSize] = useState(null);
  useEffect(() => {
    const el = ref.current;
    // Faint dots may reach the copyright line, but never sit on a word
    const measure = () => {
      const box = el.getBoundingClientRect();
      const avoid = [...el.parentElement.querySelectorAll('[data-dots-avoid]')].flatMap((n) => {
        const range = document.createRange();
        range.selectNodeContents(n);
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
            <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={color} fillOpacity={o} />
          ))}
        </svg>
      )}
    </div>
  );
}

function Deco({ kind, tint }) {
  const c = TINTS[tint];
  if (kind === 'smooth')
    return (
      <div
        aria-hidden='true'
        className='pointer-events-none absolute inset-0 -z-10 opacity-90 dark:opacity-60'
        style={{
          backgroundImage: `radial-gradient(${c} 1.8px, transparent 2.2px)`,
          backgroundSize: '26px 26px',
          maskImage:
            'linear-gradient(to right, black, transparent 28%, transparent 72%, black), linear-gradient(to bottom, transparent, black 8%)',
          maskComposite: 'intersect',
          WebkitMaskImage:
            'linear-gradient(to right, black, transparent 28%, transparent 72%, black), linear-gradient(to bottom, transparent, black 8%)',
          WebkitMaskComposite: 'source-in',
        }}
      />
    );
  if (DOT_MODES.includes(kind)) return <SideDots color={c} mode={kind} content={768} />;
  if (kind === 'sides')
    return (
      <TopoLines
        data={TOPO_SIDES}
        color={c}
        viewBox='0 0 1440 1400'
        className='inset-0 h-full w-full'
        style={SIDE_MASK}
        preserve='none'
      />
    );
  if (kind === 'peaks')
    return (
      <TopoLines
        data={TOPO_PEAKS}
        color={c}
        viewBox='0 0 1440 900'
        className='inset-x-0 top-0 h-[900px] w-full'
        style={{
          maskImage: 'radial-gradient(closest-side, transparent 55%, black)',
          WebkitMaskImage: 'radial-gradient(closest-side, transparent 55%, black)',
        }}
        strong={0.55}
        soft={0.28}
      />
    );
  if (kind === 'waves')
    return (
      <TopoLines
        data={TOPO_WAVES}
        color={c}
        viewBox='0 0 1440 700'
        className='inset-x-0 top-0 h-[700px] w-full'
        style={{
          maskImage: 'linear-gradient(to bottom, transparent, black 15%, black 45%, transparent)',
          WebkitMaskImage: 'linear-gradient(to bottom, transparent, black 15%, black 45%, transparent)',
        }}
        strong={0.5}
        soft={0.25}
      />
    );
  if (kind === 'grain')
    return (
      <div
        aria-hidden='true'
        className='pointer-events-none absolute inset-x-0 top-0 -z-10 h-[620px] [mask-image:linear-gradient(to_bottom,transparent,black_18%,black_40%,transparent)]'
      >
        <div
          className='absolute inset-0'
          style={{
            background: `radial-gradient(55% 65% at 50% 10%, color-mix(in oklab, ${c} 40%, transparent), transparent 70%)`,
          }}
        />
        <div className="absolute inset-0 opacity-40 mix-blend-overlay bg-[url(&quot;data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E&quot;)]" />
      </div>
    );
  return null;
}

function DraftSwitcher({
  q5,
  setQ5,
  q6,
  setQ6,
  lbg,
  setLbg,
  deco,
  setDeco,
  tint,
  setTint,
  pep,
  setPep,
  font,
  setFont,
  mnav,
  setMnav,
  mtitle,
  setMtitle,
  st,
  setSt,
  lvar,
  setLvar,
  ann,
  setAnn,
  annType,
  setAnnType,
  phone,
}) {
  const [open, setOpen] = useState(false);
  const [older, setOlder] = useState(false);
  const pill = (active) => `rounded px-2 py-0.5 ${active ? 'bg-primary text-primary-foreground' : 'bg-muted'}`;
  return (
    <div className='fixed right-3 bottom-3 z-50 max-h-[70svh] max-w-[calc(100vw-1.5rem)] space-y-1 overflow-y-auto rounded-lg border bg-card p-2 text-xs shadow-lg'>
      <button
        type='button'
        onClick={() => setOpen(!open)}
        className='block w-full px-1 py-1.5 text-right text-muted-foreground'
      >
        {open ? 'hide' : 'draft options'}
      </button>
      {open &&
        phone.map(([label, value, set]) => (
          <div key={label} className='flex items-center justify-end gap-1.5'>
            {label}
            {['a', 'b', 'c'].map((v) => (
              <button
                key={v}
                type='button'
                className={`${pill(value === v)} max-sm:h-9 max-sm:w-10`}
                onClick={() => set(v)}
              >
                {v}
              </button>
            ))}
          </div>
        ))}
      {open && (
        <button type='button' onClick={() => setOlder(!older)} className='block w-full px-1 py-1.5 text-right'>
          {older ? 'hide decided options' : 'decided options'}
        </button>
      )}
      {open && older && (
        <>
          {[
            ['Light bg', lbg, setLbg, ['white', 'cool']],
            ['Deco', deco, setDeco, ['none', 'smooth', ...DOT_MODES]],
            ['Pep', pep, setPep, ['off', 'on']],
            ['3rd color', tint, setTint, Object.keys(TINTS)],
            ['Font', font, setFont, Object.keys(FONTS)],
            ['Mobile nav', mnav, setMnav, ['a', 'b', 'c']],
            ['Mobile title', mtitle, setMtitle, Object.keys(MTITLE)],
            ['State', st, setSt, ['none', 'ok', 'private', 'invalid', 'loading', 'error', 'warnings', 'maint']],
            ['Announce', ann, setAnn, ['none', 'bar', 'chip', 'card']],
            ['Ann. type', annType, setAnnType, Object.keys(ANNOUNCEMENTS)],
          ].map(([label, value, set, options]) => (
            <div key={label} className='flex flex-wrap items-center gap-1'>
              {label}
              {options.map((o) => (
                <button key={o} type='button' className={pill(value === o)} onClick={() => set(o)}>
                  {o}
                </button>
              ))}
            </div>
          ))}
          <div className='flex items-center gap-1'>
            Q5 Customize
            {['a', 'b', 'c'].map((v) => (
              <button key={v} type='button' className={pill(q5 === v)} onClick={() => setQ5(v)}>
                {v}
              </button>
            ))}
          </div>
          <div className='flex items-center gap-1'>
            Q6 Result
            {['a', 'b'].map((v) => (
              <button key={v} type='button' className={pill(q6 === v)} onClick={() => setQ6(v)}>
                {v}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function HomeDraft({ count, stars, brandFont, fontVars }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [generated, setGenerated] = useState(false);
  const [customize, setCustomize] = useState(false);
  const [q5, setQ5] = useState('c');
  const [q6, setQ6] = useState('b');
  const [lbg, setLbg] = useState('cool');
  const [deco, setDeco] = useState('sprinkle');
  const [tint, setTint] = useState('purple');
  const [pep, setPep] = useState('on');
  const [font, setFont] = useState('inter');
  const [mnav, setMnav] = useState('a');
  const [mtitle, setMtitle] = useState('4xl');
  const [st, setSt] = useState('none');
  const [lvar, setLvar] = useState('skeleton');
  const [ann, setAnn] = useState('chip');
  const [annType, setAnnType] = useState('rewind');
  const [annOpen, setAnnOpen] = useState(true);
  const [save, setSave] = useState('a');
  const [phoneTabs, setPhoneTabs] = useState('a');
  const [library, setLibrary] = useState('a');
  useEffect(() => setAnnOpen(true), [ann, annType]);
  const a = ANNOUNCEMENTS[annType];
  const [run, setRun] = useState(null);
  const loading = st === 'loading' || run !== null;
  const resultRef = useScrollOnPhone(loading);

  return (
    <div
      className={`${fontVars} lbg-${lbg} lblue-logo dpal-ink flex min-h-svh flex-col bg-background text-foreground`}
      style={{ fontFamily: FONTS[font] }}
    >
      <header className={`${brandFont} sticky top-0 z-40 border-b bg-background/85 backdrop-blur`}>
        <div className='mx-auto flex h-16 max-w-7xl items-center gap-8 px-4 max-sm:gap-2'>
          <Link href='/home-draft' className='flex items-center gap-3'>
            <Image
              src='/assets/logos/trailhead-banner-logo.svg'
              alt=''
              width={44}
              height={44}
              className='size-9 drop-shadow-[0_0_8px_var(--brand)] md:size-11'
            />
            <span className='text-lg whitespace-nowrap md:text-xl'>Trailhead Banner</span>
          </Link>
          <nav className='hidden items-center gap-6 text-base md:flex'>
            <GeneratorsMenu className='text-foreground decoration-brand decoration-2 underline-offset-8 hover:underline' />
            <a
              href='/how-to'
              className='text-foreground decoration-brand decoration-2 underline-offset-8 hover:underline'
            >
              How-To
            </a>
            <a
              href='/gallery'
              className='text-foreground decoration-brand decoration-2 underline-offset-8 hover:underline'
            >
              Gallery
            </a>
          </nav>
          <MobileHeaderActions
            variant={mnav}
            brandFont={brandFont}
            dark={resolvedTheme === 'dark'}
            toggleTheme={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
            themeIcon={mounted && (resolvedTheme === 'dark' ? <Sun /> : <Moon />)}
          />
          <div className='ml-auto hidden items-center gap-2 md:flex'>
            <Button
              variant='ghost'
              size='icon'
              aria-label='Toggle theme'
              onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
            >
              {mounted && (resolvedTheme === 'dark' ? <Sun /> : <Moon />)}
            </Button>
            <Button variant='outline' size='sm'>
              Sign in
            </Button>
          </div>
        </div>
        <MobileSubnav variant={mnav} brandFont={brandFont} />
      </header>
      {ann === 'bar' && annOpen && <AnnouncementBar a={a} onClose={() => setAnnOpen(false)} />}

      <div className='relative isolate flex-1 pb-16'>
        <Deco kind={deco} tint={tint} />
        <main className='mx-auto min-h-[calc(100svh-9rem)] w-full max-w-3xl px-4 pt-20 text-center'>
          {ann === 'chip' && <AnnouncementChip a={a} />}
          {ann === 'card' && annOpen && <AnnouncementCard a={a} onClose={() => setAnnOpen(false)} />}
          <h1
            className={
              pep === 'on'
                ? `${brandFont} ${MTITLE[mtitle]} text-balance sm:text-5xl`
                : 'text-4xl font-bold tracking-tight'
            }
          >
            Generate your LinkedIn banner
          </h1>
          <p className='mt-3 text-lg text-muted-foreground'>
            With your Trailhead data: rank, badges and certifications.
          </p>
          {count != null && (
            <CountLine
              value={count}
              words='banners generated, and counting'
              brandFont={brandFont}
              className='mt-6 justify-center'
            />
          )}

          <form
            id='banner-form'
            className='mx-auto mt-3 flex max-w-xl flex-col gap-2 sm:flex-row'
            onSubmit={(e) => {
              e.preventDefault();
              setCustomize(false);
              setGenerated(false);
              setRun('loading');
              setTimeout(() => setRun('fading'), 4200);
              setTimeout(() => {
                setRun(null);
                setGenerated(true);
              }, 4700);
            }}
          >
            <div className='relative flex-1'>
              <Input
                key={st}
                className={`h-11 bg-card pr-10 text-base text-card-foreground ${FIELD_STATES[st]?.border ?? ''}`}
                placeholder='Trailhead username or profile URL'
                {...USERNAME_FIELD}
                defaultValue={st === 'none' ? '' : st === 'invalid' ? 'nabondanse' : 'nabondance'}
                aria-invalid={st === 'invalid' || undefined}
              />
              <span className='absolute top-1/2 right-3 -translate-y-1/2'>{FIELD_STATES[st]?.icon}</span>
            </div>
            <Button type='submit' size='lg' disabled={loading} className='h-11 px-6 text-base font-semibold'>
              {loading ? (
                <>
                  <Spinner /> Generating…
                </>
              ) : (
                'Generate banner'
              )}
            </Button>
          </form>
          <FieldMessage state={st} />
          <button
            type='button'
            onClick={() => setCustomize(!customize)}
            className='mt-3 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground max-sm:mt-1 max-sm:min-h-11'
          >
            <SlidersHorizontal className='size-4' /> Customize your banner{' '}
            <ChevronDown className={`size-4 transition ${customize ? 'rotate-180' : ''}`} />
          </button>
          {customize && (
            <Customize
              variant={q5}
              phoneTabs={phoneTabs}
              library={library}
              action={
                <Button
                  type='submit'
                  form='banner-form'
                  size='lg'
                  className='h-11 px-5 text-base font-semibold sm:hidden'
                >
                  Generate banner
                </Button>
              }
            />
          )}

          <div ref={resultRef} className='scroll-mt-20'>
            {loading && <Loading fading={run === 'fading'} />}
            {st === 'error' && <GenError />}
            {(generated || st === 'warnings' || st === 'maint') && !loading && st !== 'error' && (
              <Result
                key={q6}
                variant={q6}
                save={save}
                extra={st === 'warnings' ? <Warnings /> : st === 'maint' ? <Maintenance /> : null}
              />
            )}
          </div>
        </main>

        <Sponsors />
      </div>

      <footer className='relative isolate border-t' style={{ '--tint': TINTS[tint] }}>
        {DOT_MODES.includes(deco) && <FooterDots color={TINTS[tint]} />}
        <div
          data-dots-avoid
          className='mx-auto grid max-w-5xl gap-8 px-4 pt-10 pb-8 text-sm grid-cols-2 sm:pt-14 md:grid-cols-4'
        >
          <div className='space-y-3 max-sm:col-span-2'>
            <div className='flex items-center gap-2'>
              <Image src='/assets/logos/trailhead-banner-logo.svg' alt='' width={28} height={28} />
              <span className={brandFont}>Trailhead Banner</span>
            </div>
            <p className='text-balance text-muted-foreground'>
              Free and open-source LinkedIn banner generator for Trailblazers.
            </p>
            <StarButton stars={stars} />
          </div>
          {[
            [
              'Generators',
              [
                ['Banner generator', '/'],
                ['Company banner', '/company'],
                ['Trailhead Rewind', '/rewind'],
              ],
            ],
            [
              'Resources',
              [
                ['How-To', '/how-to'],
                ['Gallery', '/gallery'],
                ['Releases', '/releases'],
                ['Trailhead Stats', 'https://github.com/nabondance/Trailhead-Stats'],
              ],
            ],
            [
              'About',
              [
                ['Sponsors', '/sponsors'],
                ['Terms and privacy', '/legal'],
                ['Source code', 'https://github.com/nabondance/trailhead-banner'],
                ['Follow @nabondance', 'https://github.com/nabondance'],
              ],
            ],
          ].map(([title, links]) => (
            <div key={title} className='space-y-2'>
              <div className='font-medium'>{title}</div>
              <ul className='text-muted-foreground sm:space-y-1.5'>
                {links.map(([label, href]) => (
                  <li key={label}>
                    <a href={href} className='hover:text-foreground max-sm:block max-sm:py-2'>
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div data-dots-avoid className='mx-auto max-w-5xl px-4 pb-8 text-xs text-muted-foreground sm:pb-20'>
          © 2025-2026 Trailhead Banner by{' '}
          <a href='https://nabondance.me' className='hover:text-foreground'>
            nabondance.me
          </a>
          , powered by{' '}
          <a href='https://think2.ai' target='_blank' rel='noopener noreferrer' className='hover:text-foreground'>
            Think2
          </a>
        </div>
      </footer>
      <DraftSwitcher
        q5={q5}
        setQ5={setQ5}
        q6={q6}
        setQ6={setQ6}
        lbg={lbg}
        setLbg={setLbg}
        deco={deco}
        setDeco={setDeco}
        tint={tint}
        setTint={setTint}
        pep={pep}
        setPep={setPep}
        font={font}
        setFont={setFont}
        mnav={mnav}
        setMnav={setMnav}
        mtitle={mtitle}
        setMtitle={setMtitle}
        st={st}
        setSt={setSt}
        lvar={lvar}
        setLvar={setLvar}
        ann={ann}
        setAnn={setAnn}
        annType={annType}
        setAnnType={setAnnType}
        phone={[
          ['2. Save button', save, setSave],
          ['3. Customize tabs', phoneTabs, setPhoneTabs],
          ['6. Backgrounds', library, setLibrary],
        ]}
      />
    </div>
  );
}
