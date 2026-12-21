'use client';

import { useEffect, useState } from 'react';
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
    cta: 'Let it snow',
    rate: 2,
  },
];

const STYLES = [
  ['a', 'Line', 'The current draft: a quiet sentence, the number in purple. A short pulse when it changes.', false],
  ['b', 'Live chip', 'A pill with a green live dot. A "+1" rises from the number on each new generation.', false],
  ['c', 'Odometer', 'The digits roll like a counter, in the logo font. Feels alive without extra UI.', false],
  [
    'd',
    'Stat under the form',
    'A large rolling number below the form: proof once the visitor has read the pitch.',
    true,
  ],
  ['e', 'Card', 'Like production: a card above the form, the number rolling in the logo font.', false],
];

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

  return { value, bump, offline: state === 'offline' };
}

function Digit({ d }) {
  return (
    // Anta has no tabular digits: the column takes the width of the digit it shows
    <span className='relative inline-block h-[1.15em] overflow-hidden leading-[1.15em] transition-[width]'>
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
    <span className='inline-flex align-bottom'>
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

function Counter({ style, live, ctx, brandFont, large }) {
  const text = live.offline ? rounded(live.value) : fmt(live.value);
  const number = live.offline ? text : <Odometer value={live.value} />;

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

function MiniHero({ ctx, style, below, live, brandFont }) {
  const counter = <Counter style={style} live={live} ctx={ctx} brandFont={brandFont} />;
  return (
    <div className='flex flex-col items-center rounded-xl border bg-background p-5 text-center'>
      <p className='text-xs text-muted-foreground'>{ctx.page}</p>
      <p className={`${brandFont} mt-2 text-xl leading-tight`}>{ctx.title}</p>
      <p className='mt-1 text-sm text-muted-foreground'>{ctx.sub}</p>
      {!below && <div className='mt-4'>{counter}</div>}
      <div className='mt-3 flex w-full gap-2 text-sm'>
        <div className='h-9 flex-1 truncate rounded-md border bg-card px-3 text-left leading-9 text-muted-foreground'>
          Username
        </div>
        <div className='h-9 rounded-md bg-primary px-3 leading-9 font-semibold text-primary-foreground'>{ctx.cta}</div>
      </div>
      {below && <div className='mt-6'>{counter}</div>}
    </div>
  );
}

function Board({ brandFont, counts, state, pace, style }) {
  const lives = {
    home: useLive(counts.home, state, pace, CONTEXTS[0].rate),
    company: useLive(counts.company, state, pace, CONTEXTS[1].rate),
    rewind: useLive(counts.rewind, state, pace, CONTEXTS[2].rate),
  };
  const below = STYLES.find(([id]) => id === style)[3];
  const home = <Counter style={style} live={lives.home} ctx={CONTEXTS[0]} brandFont={brandFont} large />;

  return (
    <>
      <section className='mt-10 rounded-2xl border bg-background p-6 text-center sm:p-10'>
        <p className='text-xs text-muted-foreground'>
          At real size on the home, style {style} (switch it in the panel)
        </p>
        <h2 className={`${brandFont} mt-6 text-4xl sm:text-5xl`}>Generate your LinkedIn banner</h2>
        <p className='mt-3 text-lg text-muted-foreground'>With your Trailhead data: rank, badges and certifications.</p>
        {!below && <div className='mt-6'>{home}</div>}
        <div className='mx-auto mt-3 flex max-w-xl flex-col gap-2 sm:flex-row'>
          <Input className='h-11 bg-background text-base' placeholder='Trailhead username or profile URL' />
          <Button size='lg' className='h-11 px-6 text-base font-semibold'>
            Generate banner
          </Button>
        </div>
        {below && <div className='mt-10'>{home}</div>}
      </section>

      {STYLES.map(([id, name, desc, under]) => (
        <section key={id} className='mt-8'>
          <h2 className='font-semibold'>
            <span className='text-brand'>{id})</span> {name}
          </h2>
          <p className='mt-1 text-sm text-muted-foreground'>{desc}</p>
          <div className='mt-4 grid gap-3 md:grid-cols-3'>
            {CONTEXTS.map((ctx) => (
              <MiniHero key={ctx.id} ctx={ctx} style={id} below={under} live={lives[ctx.id]} brandFont={brandFont} />
            ))}
          </div>
        </section>
      ))}
    </>
  );
}

export default function CountersDraft({ brandFont, stars, counts }) {
  const [style, setStyle] = useState('e');
  const [state, setState] = useState('live');
  const [pace, setPace] = useState('calm');

  return (
    <Shell
      brandFont={brandFont}
      stars={stars}
      content={1024}
      panel={
        <DraftPanel
          rows={[
            ['Real size', style, setStyle, ['a', 'b', 'c', 'd', 'e']],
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
        <Board key={`${state}-${pace}`} brandFont={brandFont} counts={counts} state={state} pace={pace} style={style} />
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
