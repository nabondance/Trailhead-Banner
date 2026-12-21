'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import scout from '@/assets/logos/Rank/scout.png';
import hiker from '@/assets/logos/Rank/hiker.png';
import explorer from '@/assets/logos/Rank/explorer.png';
import adventurer from '@/assets/logos/Rank/adventurer.png';
import mountaineer from '@/assets/logos/Rank/mountaineer.png';
import expeditioner from '@/assets/logos/Rank/expeditioner.png';
import ranger from '@/assets/logos/Rank/ranger.png';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Shell, { DraftPanel } from '../home-draft/Shell';
import { PageHeader } from '../home-draft/Content';

const CONTEXTS = [
  {
    id: 'home',
    page: 'Banner generator',
    title: 'Generate your LinkedIn banner',
    sub: 'With your Trailhead data: rank, badges and certifications.',
    line: 'banners generated and still counting',
    short: 'banners generated',
    board: 'BANNERS GENERATED',
    boardShort: 'BANNERS',
    noun: 'banners',
    last: 'Last banner made',
    words: {
      production: ['Already', 'amazing banners generated and still counting!'],
      counting: ['Already', 'banners generated, and counting'],
      'so far': ['', 'banners made by Trailblazers so far'],
      join: ['Join the Trailblazers behind', 'banners'],
    },
    inline: 'made so far.',
    link: 'See examples',
    cta: 'Generate banner',
    rate: 1,
  },
  {
    id: 'company',
    page: 'Company banner',
    title: 'One banner for the whole team',
    sub: 'Your teammates certifications, on one banner.',
    line: 'team banners generated and still counting',
    short: 'team banners generated',
    board: 'TEAM BANNERS',
    boardShort: 'TEAM BANNERS',
    noun: 'team banners',
    last: 'Last team banner made',
    words: {
      production: ['Already', 'amazing company banners generated and still counting!'],
      counting: ['Already', 'company banners generated, and counting'],
      'so far': ['', 'team banners made so far'],
      join: ['Join the teams behind', 'company banners'],
    },
    inline: 'made so far.',
    link: 'See examples',
    cta: 'Generate',
    rate: 4,
  },
  {
    id: 'rewind',
    page: 'Trailhead Rewind',
    title: 'Your year on Trailhead, in a snow globe',
    sub: 'Your 2026 badges, certifications and stamps.',
    line: 'Rewinds of 2026 already shaken',
    short: 'Rewinds of 2026 shaken',
    board: 'GLOBES SHAKEN',
    boardShort: 'GLOBES',
    noun: 'globes shaken',
    last: 'Last globe shaken',
    words: {
      production: ['', 'Rewinds of 2026 already shaken'],
      counting: ['Already', 'globes shaken this year, and counting'],
      'so far': ['', 'snow globes shaken so far this year'],
      join: ['Join the Trailblazers behind', 'snow globes this year'],
    },
    inline: 'shaken so far this year.',
    cta: 'Let it snow',
    rate: 2,
  },
];

// [id, name, description, where it sits: top (above the title), sub (in the subtitle), mid (above the form), form (on the form), below]
const STYLES = [
  [
    'l',
    'Production, modernized',
    'The production counter and its sentence, in the 2.0 look: a light purple bar above the form.',
    'mid',
  ],
  ['o', 'Dot line', 'The number and its words on one line of dots, the same size.', 'below'],
  ['n', 'Dot board', 'The number and its label both in dots, one LED board.', 'below'],
  ['k', 'Dot digits', 'The number in the site dots, like an LED board. Changed digits re-form dot by dot.', 'below'],
  ['c', 'Odometer', 'The digits roll like a counter, in the logo font.', 'mid'],
];

const EARLIER = [
  ['m', 'Production, on the form', 'The same sentence as the header band of the form, like Convertio.', 'form'],
  [
    'f',
    'Announcement pill',
    'The pill above the title that Vercel, Linear or shadcn use, with a link to the gallery.',
    'top',
  ],
  ['g', 'Rank stack', 'The avatar-stack pattern, with Trailhead ranks instead of faces.', 'below'],
  ['h', 'In the subtitle', 'No extra UI: the count is part of the sentence.', 'sub'],
  ['i', 'Last one', 'When the last banner was made, ticking every second: live, from real events.', 'below'],
  ['j', 'Stats strip', 'Stripe or Supabase style: every count side by side, the page own one in purple.', 'below'],
  ['a', 'Line', 'A quiet sentence, the number in purple. A short pulse when it changes.', 'mid'],
  ['b', 'Live chip', 'A pill with a green live dot. A "+1" rises from the number on each new generation.', 'mid'],
  ['d', 'Stat under the form', 'A large rolling number below the form.', 'below'],
  ['e', 'Card', 'Like production: a card above the form.', 'mid'],
];
const ALL = [...STYLES, ...EARLIER];

const RANKS = [
  ['Scout', scout],
  ['Hiker', hiker],
  ['Explorer', explorer],
  ['Adventurer', adventurer],
  ['Mountaineer', mountaineer],
  ['Expeditioner', expeditioner],
  ['Ranger', ranger],
];

// 5x7 dot-matrix characters
const GLYPHS = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01111'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '10001', '11001', '10101', '10011', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  ' ': ['000', '000', '000', '000', '000', '000', '000'],
  0: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  1: ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  2: ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
  3: ['11111', '00010', '00100', '00010', '00001', '10001', '01110'],
  4: ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  5: ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  6: ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  7: ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  8: ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  9: ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  ',': ['00', '00', '00', '00', '01', '01', '10'],
  '+': ['000', '000', '010', '111', '010', '000', '000'],
};

const RULES = [
  'Starts at the count rendered by the server: the number is there on first paint (today: 0, then 4 s of count-up).',
  'If the live count differs, it catches up from there in about a second (State: first load).',
  'Every new generation, from anyone: +1 with a short animation, one at a time.',
  'Live updates lost: the rounded figure ("45,000+") and a grey dot until the connection is back (State: offline).',
  'Count unknown (database down and no build-time figure): the counter is hidden, never "0".',
  'Screen readers get the number once, updates are not announced. Reduced motion: no roll, no pulse, no ping.',
  'One component everywhere, only the wording changes. Rewind counts the current edition only.',
];

const fmt = (n) => n.toLocaleString('en-US');
const floorK = (n) => (n < 1000 ? n : Math.floor(n / 1000) * 1000);
const rounded = (n) => (n < 1000 ? `${n}` : `${fmt(floorK(n))}+`);

function useLive(target, state, pace, rate) {
  const [value, setValue] = useState(state === 'first load' ? floorK(target) : target);
  const [bump, setBump] = useState(0);
  const [lastAt, setLastAt] = useState(() => Date.now() - 12000);

  useEffect(() => {
    let raf;
    let timer;
    const from = state === 'first load' ? floorK(target) : target;
    if (from !== target) {
      const start = performance.now();
      const step = (t) => {
        const p = Math.min(1, (t - start) / 1200);
        setValue(Math.round(from + (target - from) * (1 - (1 - p) ** 3)));
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }
    if (state !== 'offline') {
      const [min, max] = pace === 'busy' ? [900, 2500] : [3500, 8000];
      const tick = (wait) => {
        timer = setTimeout(
          () => {
            setValue((v) => v + 1);
            setBump((b) => b + 1);
            setLastAt(Date.now());
            tick(0);
          },
          wait + (min + Math.random() * (max - min)) * rate
        );
      };
      tick(state === 'first load' ? 1400 : 0);
    }
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, [target, state, pace, rate]);

  return { value, bump, lastAt, offline: state === 'offline' };
}

function Digit({ d }) {
  return (
    // Anta has no tabular digits: the column takes the width of the digit it shows
    // clip-path instead of overflow: hidden keeps the digit's baseline, so it lines up with the text around it
    <span className='relative inline-block h-[1.15em] leading-[1.15em] transition-[width] [clip-path:inset(0)]'>
      <span className='invisible'>{d}</span>
      <span
        className='odo-strip absolute inset-x-0 top-0 flex flex-col items-center'
        style={{ transform: `translateY(calc(${d} * -1.15em))` }}
      >
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <span key={n}>{n}</span>
        ))}
      </span>
    </span>
  );
}

function Odometer({ value }) {
  const chars = [...fmt(value)];
  return (
    <span className='inline-flex align-baseline'>
      <span className='sr-only'>{fmt(value)}</span>
      <span aria-hidden className='inline-flex'>
        {chars.map((ch, i) =>
          /\d/.test(ch) ? <Digit key={chars.length - i} d={Number(ch)} /> : <span key={chars.length - i}>{ch}</span>
        )}
      </span>
    </span>
  );
}

function LiveDot({ offline }) {
  return (
    <span className='relative flex size-2 shrink-0' title={offline ? 'Live updates paused' : 'Live'}>
      {!offline && (
        <span className='absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60 motion-reduce:hidden' />
      )}
      <span
        className={`relative inline-flex size-2 rounded-full ${offline ? 'bg-muted-foreground/40' : 'bg-success'}`}
      />
    </span>
  );
}

// Width of a board in dot columns: each character plus one unlit column between characters
const boardCols = (text) =>
  [...text].reduce((n, ch, i) => n + (GLYPHS[ch]?.[0].length ?? 0) + (i && GLYPHS[ch] ? 1 : 0), 0);

// `label` from that character on, lit dots are grey instead of purple
function DotDigits({ text, large, step = large ? 7 : 6, r = step * 0.36, className = 'text-brand', label = Infinity }) {
  const dots = [];
  let x = 0;
  [...text].forEach((ch, ci) => {
    const glyph = GLYPHS[ch];
    if (!glyph) return;
    // keyed from the right, so a digit keeps its dots when the number grows
    const slot = text.length - ci;
    // one unlit column between characters, so the board reads as a single grid
    const rows = ci ? glyph.map((row) => `0${row}`) : glyph;
    rows.forEach((row, ry) =>
      [...row].forEach((bit, cx) =>
        dots.push({
          key: `${slot}-${cx}-${ry}`,
          x: x + cx * step,
          y: ry * step,
          on: bit === '1',
          text: ci >= label,
          d: (cx * 7 + ry * 13 + slot * 5) % 10,
        })
      )
    );
    x += rows[0].length * step;
  });
  const w = x;
  return (
    <svg
      width={w}
      height={7 * step}
      viewBox={`${-step / 2} ${-step / 2} ${w} ${7 * step}`}
      role='img'
      aria-label={text}
      className={`h-auto max-w-full ${className}`}
    >
      {dots.map((d) => (
        <circle
          key={d.key}
          cx={d.x}
          cy={d.y}
          r={r}
          fill={d.on && d.text ? 'var(--muted-foreground)' : 'currentColor'}
          className='transition-opacity duration-500 motion-reduce:transition-none'
          style={{ opacity: d.on ? 1 : 0.08, transitionDelay: `${d.d * 40}ms` }}
        />
      ))}
    </svg>
  );
}

const ago = (ms) => {
  const s = Math.max(0, Math.round(ms / 1000));
  if (s < 2) return 'just now';
  return s < 60 ? `${s} s ago` : `${Math.floor(s / 60)} min ago`;
};

function LastOne({ live, ctx, text, large }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  if (live.offline)
    return (
      <p className='text-sm text-muted-foreground'>
        <span className='font-semibold text-foreground'>{text}</span> {ctx.noun}
      </p>
    );
  return (
    <p
      className={`flex items-center justify-center text-sm text-muted-foreground ${large ? 'gap-x-2' : 'flex-col gap-1'}`}
    >
      <span className='inline-flex items-center gap-2'>
        <span key={live.bump} className={`size-1.5 rounded-full bg-brand ${live.bump ? 'count-flash' : ''}`} />
        <span suppressHydrationWarning>
          {ctx.last} {ago(now - live.lastAt)}
        </span>
      </span>
      {large && <span aria-hidden>·</span>}
      <span>
        <span className='font-semibold text-foreground tabular-nums'>{text}</span> in total
      </span>
    </p>
  );
}

function Strip({ lives, ctx, brandFont, stars, large }) {
  const items = [
    ['home', lives.home, 'banners'],
    ['company', lives.company, 'team banners'],
    ['rewind', lives.rewind, 'Rewinds 2026'],
    ['stars', null, 'GitHub stars'],
  ];
  return (
    <dl
      className={`grid w-full gap-y-4 border-t pt-5 ${large ? 'max-w-2xl grid-cols-2 sm:grid-cols-4' : 'grid-cols-2'}`}
    >
      {items.map(([id, l, label]) => (
        <div
          key={id}
          className={`flex flex-col-reverse items-center ${large ? 'sm:border-l sm:first:border-l-0' : ''}`}
        >
          <dt className='mt-1 text-xs text-muted-foreground'>{label}</dt>
          <dd
            className={`${brandFont} ${large ? 'text-3xl' : 'text-xl'} ${id === ctx.id ? 'text-brand' : 'text-foreground'}`}
          >
            {l ? l.offline ? rounded(l.value) : <Odometer value={l.value} /> : fmt(stars ?? 49)}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Counter({ style, live, ctx, brandFont, large, lives, stars }) {
  const text = live.offline ? rounded(live.value) : fmt(live.value);
  const number = live.offline ? text : <Odometer value={live.value} />;

  if (style === 'l' || style === 'm') {
    const [before, after] = ctx.words[ctx.wording ?? 'counting'];
    const sentence = (
      <>
        {before && `${before} `}
        <span className='font-semibold text-brand tabular-nums'>{number}</span> {after}
      </>
    );
    if (style === 'm') return <p className={large ? 'text-[15px]' : 'text-xs'}>{sentence}</p>;
    return (
      <p
        className={`mx-auto w-full max-w-xl rounded-xl border border-brand/15 bg-brand/5 px-4 font-medium text-foreground ${large ? 'py-2.5 text-[15px]' : 'py-2 text-xs'}`}
      >
        {sentence}
      </p>
    );
  }
  if (style === 'f')
    return (
      <a
        href='/gallery-draft'
        className={`group inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-muted-foreground shadow-xs transition hover:border-primary ${large ? 'text-sm' : 'text-xs'}`}
      >
        <span>
          <span className='font-semibold text-foreground tabular-nums'>{number}</span> {ctx.noun}
        </span>
        {ctx.link && (
          <>
            <span className='h-3.5 w-px bg-border' />
            <span className='inline-flex items-center gap-1 font-medium text-brand'>
              {ctx.link}
              <ArrowRight className='size-3.5 transition group-hover:translate-x-0.5' />
            </span>
          </>
        )}
      </a>
    );
  if (style === 'g')
    return (
      <div className='flex flex-col items-center gap-2'>
        <div className='flex'>
          {RANKS.map(([name, src]) => (
            <span
              key={name}
              title={name}
              className={`-ml-2 flex items-center justify-center rounded-full bg-card shadow-xs ring-2 ring-background first:ml-0 ${large ? 'size-10' : 'size-8'}`}
            >
              <Image src={src} alt='' className='h-auto w-[78%]' />
            </span>
          ))}
        </div>
        <p className='text-sm text-muted-foreground'>
          <span className='font-semibold text-foreground tabular-nums'>{number}</span> {ctx.noun}, from Scouts to
          Rangers
        </p>
      </div>
    );
  if (style === 'h')
    return (
      <span>
        <span className='font-semibold text-foreground tabular-nums'>{number}</span> {ctx.inline}
      </span>
    );
  if (style === 'i') return <LastOne live={live} ctx={ctx} text={text} large={large} />;
  if (style === 'j') return <Strip lives={lives} ctx={ctx} brandFont={brandFont} stars={stars} large={large} />;
  if (style === 'o') {
    const line = `${text} ${large ? ctx.board : ctx.boardShort}`;
    return (
      <DotDigits
        text={line}
        label={text.length + 1}
        step={Math.min(large ? 5 : 3.4, (large ? 576 : 250) / boardCols(line))}
      />
    );
  }
  if (style === 'n')
    return (
      <div className='flex flex-col items-center gap-2.5'>
        <DotDigits text={text} step={large ? 9 : 6} />
        {/* the label board takes the number's width, so the two read as one block */}
        <DotDigits
          text={ctx.board}
          step={Math.min(3.6, Math.max(2, (boardCols(text) * (large ? 9 : 6)) / boardCols(ctx.board)))}
          className='text-muted-foreground'
        />
      </div>
    );
  if (style === 'k')
    return (
      <div className='flex flex-col items-center'>
        <DotDigits text={text} large={large} />
        <span className='mt-3 text-xs font-medium tracking-wide text-muted-foreground uppercase'>{ctx.short}</span>
      </div>
    );

  if (style === 'a')
    return (
      <p className={`${large ? 'text-sm' : 'text-xs sm:text-sm'} text-muted-foreground`}>
        <span
          key={live.bump}
          className={`inline-block font-semibold text-brand tabular-nums ${live.bump ? 'count-flash' : ''}`}
        >
          {text}
        </span>{' '}
        {ctx.line}
      </p>
    );
  if (style === 'b')
    return (
      <p className='inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-sm text-muted-foreground shadow-xs'>
        <LiveDot offline={live.offline} />
        <span className='relative font-semibold text-foreground tabular-nums'>
          {text}
          {live.bump > 0 && !live.offline && (
            <span
              key={live.bump}
              aria-hidden
              className='count-rise pointer-events-none absolute -top-3 right-0 text-xs font-semibold text-success'
            >
              +1
            </span>
          )}
        </span>
        {ctx.short}
      </p>
    );
  if (style === 'c')
    return (
      <p className='flex flex-wrap items-baseline justify-center gap-x-2 text-sm text-muted-foreground'>
        <span className={`${brandFont} ${large ? 'text-2xl' : 'text-xl'} text-brand`}>{number}</span>
        {ctx.line}
      </p>
    );
  if (style === 'e')
    return (
      <p
        className={`mx-auto flex w-full flex-wrap items-baseline justify-center gap-x-2 rounded-xl border bg-card px-4 py-3 font-medium text-foreground shadow-sm ${large ? 'max-w-xl text-base' : 'text-sm'}`}
      >
        <span className={`${brandFont} ${large ? 'text-3xl' : 'text-2xl'} text-brand`}>{number}</span>
        {ctx.line}
      </p>
    );
  return (
    <div className='flex flex-col items-center'>
      <span className={`${brandFont} ${large ? 'text-5xl' : 'text-4xl'} text-brand`}>{number}</span>
      <span className='mt-2 flex items-center gap-1.5 text-xs font-medium tracking-wide text-muted-foreground uppercase'>
        <LiveDot offline={live.offline} /> {ctx.short}
      </span>
    </div>
  );
}

function Hero({ ctx, place, counter, brandFont, large }) {
  const at = (where, gap) => place === where && <div className={`flex w-full justify-center ${gap}`}>{counter}</div>;
  return (
    <>
      {at('top', large ? 'mb-6' : 'mb-3')}
      <p className={`${brandFont} ${large ? 'text-4xl sm:text-5xl' : 'text-xl leading-tight'}`}>{ctx.title}</p>
      <p className={large ? 'mt-3 text-lg text-muted-foreground' : 'mt-1 text-sm text-muted-foreground'}>
        {ctx.sub}
        {place === 'sub' && <> {counter}</>}
      </p>
      {at('mid', large ? 'mt-6' : 'mt-4')}
      {place === 'form' ? (
        <div
          className={`mx-auto w-full overflow-hidden rounded-xl border bg-card shadow-sm ${large ? 'mt-6 max-w-xl' : 'mt-4'}`}
        >
          <div className={`border-b bg-brand/5 font-medium text-foreground ${large ? 'px-4 py-2.5' : 'px-3 py-2'}`}>
            {counter}
          </div>
          <div className={`flex gap-2 ${large ? 'flex-col p-3 sm:flex-row' : 'p-2 text-sm'}`}>
            {large ? (
              <>
                <Input className='h-11 bg-background text-base' placeholder='Trailhead username or profile URL' />
                <Button size='lg' className='h-11 px-6 text-base font-semibold'>
                  {ctx.cta}
                </Button>
              </>
            ) : (
              <>
                <div className='h-9 flex-1 truncate rounded-md border bg-background px-3 text-left leading-9 text-muted-foreground'>
                  Username
                </div>
                <div className='h-9 rounded-md bg-primary px-3 leading-9 font-semibold text-primary-foreground'>
                  {ctx.cta}
                </div>
              </>
            )}
          </div>
        </div>
      ) : large ? (
        <div className='mx-auto mt-6 flex w-full max-w-xl flex-col gap-2 sm:flex-row'>
          <Input className='h-11 bg-background text-base' placeholder='Trailhead username or profile URL' />
          <Button size='lg' className='h-11 px-6 text-base font-semibold'>
            {ctx.cta}
          </Button>
        </div>
      ) : (
        <div className='mt-4 flex w-full gap-2 text-sm'>
          <div className='h-9 flex-1 truncate rounded-md border bg-card px-3 text-left leading-9 text-muted-foreground'>
            Username
          </div>
          <div className='h-9 rounded-md bg-primary px-3 leading-9 font-semibold text-primary-foreground'>
            {ctx.cta}
          </div>
        </div>
      )}
      {at('below', large ? 'mt-10' : 'mt-6')}
    </>
  );
}

function Grid({ styles, lives, brandFont, stars, contexts }) {
  return styles.map(([id, name, desc, place]) => (
    <section key={id} className='mt-8'>
      <h2 className='font-semibold'>
        <span className='text-brand'>{id})</span> {name}
      </h2>
      <p className='mt-1 text-sm text-muted-foreground'>{desc}</p>
      <div className='mt-4 grid gap-3 md:grid-cols-3'>
        {contexts.map((ctx) => (
          <div key={ctx.id} className='flex flex-col items-center rounded-xl border bg-background p-5 text-center'>
            <p className='mb-2 text-xs text-muted-foreground'>{ctx.page}</p>
            <Hero
              ctx={ctx}
              place={place}
              brandFont={brandFont}
              counter={
                <Counter style={id} live={lives[ctx.id]} ctx={ctx} brandFont={brandFont} lives={lives} stars={stars} />
              }
            />
          </div>
        ))}
      </div>
    </section>
  ));
}

function Board({ brandFont, counts, state, pace, style, stars, wording }) {
  const contexts = CONTEXTS.map((c) => ({ ...c, wording }));
  const lives = {
    home: useLive(counts.home, state, pace, CONTEXTS[0].rate),
    company: useLive(counts.company, state, pace, CONTEXTS[1].rate),
    rewind: useLive(counts.rewind, state, pace, CONTEXTS[2].rate),
  };
  const place = ALL.find(([id]) => id === style)[3];

  return (
    <>
      <section className='mt-10 flex flex-col items-center rounded-2xl border bg-background p-6 text-center sm:p-10'>
        <p className='mb-6 text-xs text-muted-foreground'>
          At real size on the home, style {style} (switch it in the panel)
        </p>
        <Hero
          large
          ctx={contexts[0]}
          place={place}
          brandFont={brandFont}
          counter={
            <Counter
              style={style}
              live={lives.home}
              ctx={contexts[0]}
              brandFont={brandFont}
              lives={lives}
              stars={stars}
              large
            />
          }
        />
      </section>
      <Grid styles={STYLES} lives={lives} brandFont={brandFont} stars={stars} contexts={contexts} />
      <details className='mt-10'>
        <summary className='cursor-pointer font-semibold'>Other styles</summary>
        <Grid styles={EARLIER} lives={lives} brandFont={brandFont} stars={stars} contexts={contexts} />
      </details>
    </>
  );
}

export default function CountersDraft({ brandFont, stars, counts }) {
  const [style, setStyle] = useState('o');
  const [state, setState] = useState('live');
  const [pace, setPace] = useState('calm');
  const [wording, setWording] = useState('counting');

  return (
    <Shell
      brandFont={brandFont}
      stars={stars}
      content={1024}
      panel={
        <DraftPanel
          rows={[
            ['Real size', style, setStyle, STYLES.map(([id]) => id)],
            ['Wording (l)', wording, setWording, ['production', 'counting', 'so far', 'join']],
            ['State', state, setState, ['live', 'first load', 'offline']],
            ['Pace', pace, setPace, ['calm', 'busy']],
          ]}
        />
      }
    >
      <main className='mx-auto w-full max-w-5xl px-4 pt-14 pb-10'>
        <PageHeader
          brandFont={brandFont}
          eyebrow='Generation counters'
          title='Counters that feel live'
          intro='The live count of generated banners, company banners and Rewinds, on the three generator pages. Production-scale figures, simulated new generations.'
        />
        <Board
          key={`${state}-${pace}`}
          brandFont={brandFont}
          counts={counts}
          state={state}
          pace={pace}
          style={style}
          stars={stars}
          wording={wording}
        />
        <section className='mt-12 rounded-xl border bg-card p-5'>
          <h2 className='font-semibold'>Behaviour, the same for every style</h2>
          <ul className='mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted-foreground marker:text-brand'>
            {RULES.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </section>
      </main>
    </Shell>
  );
}
