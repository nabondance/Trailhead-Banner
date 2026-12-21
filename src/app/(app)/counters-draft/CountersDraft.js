'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Shell, { DraftPanel } from '../home-draft/Shell';
import { PageHeader } from '../home-draft/Content';
import CountLine from '../home-draft/CountLine';

const CONTEXTS = [
  {
    id: 'home',
    page: 'Banner generator',
    title: 'Generate your LinkedIn banner',
    sub: 'With your Trailhead data: rank, badges and certifications.',
    words: 'banners generated, and counting',
    cta: 'Generate banner',
    rate: 1,
  },
  {
    id: 'company',
    page: 'Company banner',
    title: 'One banner for the whole team',
    sub: 'Your teammates certifications, on one banner.',
    words: 'company banners generated, and counting',
    cta: 'Generate',
    rate: 4,
  },
  {
    id: 'rewind',
    page: 'Trailhead Rewind',
    title: 'Your year on Trailhead, in a snow globe',
    sub: 'Your 2026 badges, certifications and stamps.',
    words: 'globes shaken this year, and counting',
    tint: 'text-rewind',
    cta: 'Let it snow',
    rate: 2,
  },
];

const RULES = [
  'Starts at the count rendered by the server: the number is there on first paint (today: 0, then 4 s of count-up).',
  'If the live count differs, it catches up from there in about a second (State: first load).',
  'Every new generation, from anyone: +1, the changed digits roll, one at a time.',
  'Live updates lost: the rounded figure ("45,000+") until the connection is back (State: offline).',
  'Count unknown (database down and no build-time figure): the counter is hidden, never "0".',
  'Screen readers get the number once, updates are not announced. Reduced motion: no roll.',
  'One component everywhere, only the wording changes. Rewind counts the current edition only, its number in the Rewind green.',
];

const floorK = (n) => (n < 1000 ? n : Math.floor(n / 1000) * 1000);

function useLive(target, state, pace, rate) {
  const [value, setValue] = useState(state === 'first load' ? floorK(target) : target);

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

  return { value, offline: state === 'offline' };
}

function Hero({ ctx, live, brandFont, large }) {
  return (
    <>
      <p className={`${brandFont} ${large ? 'text-4xl sm:text-5xl' : 'text-xl leading-tight'}`}>{ctx.title}</p>
      <p className={large ? 'mt-3 text-lg text-muted-foreground' : 'mt-1 text-sm text-muted-foreground'}>{ctx.sub}</p>
      <CountLine
        value={live.value}
        offline={live.offline}
        words={ctx.words}
        tint={ctx.tint}
        brandFont={brandFont}
        large={large}
        className={`justify-center ${large ? 'mt-6' : 'mt-4'}`}
      />
      {large ? (
        <div className='mx-auto mt-3 flex w-full max-w-xl flex-col gap-2 sm:flex-row'>
          <Input className='h-11 bg-background text-base' placeholder='Trailhead username or profile URL' />
          <Button size='lg' className='h-11 px-6 text-base font-semibold'>
            {ctx.cta}
          </Button>
        </div>
      ) : (
        <div className='mt-3 flex w-full gap-2 text-sm'>
          <div className='h-9 flex-1 truncate rounded-md border bg-card px-3 text-left leading-9 text-muted-foreground'>
            Username
          </div>
          <div className='h-9 rounded-md bg-primary px-3 leading-9 font-semibold text-primary-foreground'>
            {ctx.cta}
          </div>
        </div>
      )}
    </>
  );
}

function Board({ brandFont, counts, state, pace }) {
  const lives = {
    home: useLive(counts.home, state, pace, CONTEXTS[0].rate),
    company: useLive(counts.company, state, pace, CONTEXTS[1].rate),
    rewind: useLive(counts.rewind, state, pace, CONTEXTS[2].rate),
  };

  return (
    <>
      <section className='mt-10 flex flex-col items-center rounded-2xl border bg-background p-6 text-center sm:p-10'>
        <p className='mb-6 text-xs text-muted-foreground'>At real size on the home</p>
        <Hero large ctx={CONTEXTS[0]} live={lives.home} brandFont={brandFont} />
      </section>
      <div className='mt-8 grid gap-3 md:grid-cols-3'>
        {CONTEXTS.map((ctx) => (
          <div key={ctx.id} className='flex flex-col items-center rounded-xl border bg-background p-5 text-center'>
            <p className='mb-2 text-xs text-muted-foreground'>{ctx.page}</p>
            <Hero ctx={ctx} live={lives[ctx.id]} brandFont={brandFont} />
          </div>
        ))}
      </div>
    </>
  );
}

export default function CountersDraft({ brandFont, stars, counts }) {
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
            ['State', state, setState, ['live', 'first load', 'offline']],
            ['Pace', pace, setPace, ['calm', 'busy']],
          ]}
        />
      }
    >
      <main className='mx-auto w-full max-w-5xl px-4 pt-14 pb-10'>
        <PageHeader brandFont={brandFont} eyebrow='Generation counters' title='Counters that feel live' />
        <Board key={`${state}-${pace}`} brandFont={brandFont} counts={counts} state={state} pace={pace} />
        <section className='mt-12 rounded-xl border bg-card p-5'>
          <h2 className='font-semibold'>Behaviour</h2>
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
