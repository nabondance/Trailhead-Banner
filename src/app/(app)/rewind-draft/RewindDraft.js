'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  ChevronDown,
  Download,
  Film,
  Gem,
  Link2,
  MountainSnow,
  Share2,
  Snowflake,
  Sparkles,
  TreePine,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Shell, { DraftPanel } from '../home-draft/Shell';
import CountLine from '../home-draft/CountLine';
import { USERNAME_FIELD } from '../home-draft/Phone';
import globe from './globe-still.png';

// Deterministic flakes so server and client render the same snow
const FLAKES = Array.from({ length: 48 }, (_, i) => {
  // Rounded: long decimals serialize differently on the server and in the browser
  const r = (n, k) => Math.round(((((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1) + 1) % 1) * k);
  return {
    left: r(1, 100),
    size: 2 + r(2, 4),
    delay: -r(3, 14),
    duration: 9 + r(4, 9),
    drift: r(5, 40) - 20,
    o: (35 + r(6, 55)) / 100,
  };
});

function Snow() {
  return (
    <div aria-hidden='true' className='pointer-events-none absolute inset-0 overflow-hidden'>
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className='snowflake absolute -top-4 rounded-full bg-[#9db0d6] dark:bg-white'
          style={{
            left: `${f.left}%`,
            width: f.size,
            height: f.size,
            opacity: f.o,
            animationDelay: `${f.delay}s`,
            animationDuration: `${f.duration}s`,
            '--drift': `${f.drift}px`,
          }}
        />
      ))}
    </div>
  );
}

function Globe({ className = '' }) {
  return (
    <Image
      src={globe}
      alt='A Trailhead Rewind snow globe'
      className={`w-full rounded-2xl shadow-2xl shadow-black/40 ${className}`}
      priority
    />
  );
}

function Entry({ brandFont }) {
  return (
    <div className='grid items-center gap-12 md:grid-cols-[1fr_420px]'>
      <div>
        <p className={`flex items-center gap-2 text-sm font-medium text-rewind`}>
          <Snowflake className='size-4' /> Trailhead Rewind 2026
        </p>
        <h1 className={`${brandFont} mt-3 text-4xl sm:text-5xl`}>
          Your year on Trailhead, <span className='whitespace-nowrap'>in a snow globe.</span>
        </h1>
        <p className={`mt-4 text-lg text-muted-foreground`}>
          Fill a snow globe with your 2026 certifications and stamps, shake it, and share it.
        </p>
        <CountLine
          value={3412}
          words='globes shaken this year, and counting'
          tint='text-rewind'
          brandFont={brandFont}
          className='mt-6'
        />
        <form className='mt-3 flex max-w-xl flex-col gap-2 sm:flex-row'>
          <Input
            placeholder='Trailhead username or profile URL'
            className='h-11 bg-card text-base sm:flex-1'
            {...USERNAME_FIELD}
          />
          <Button size='lg' className='h-11 px-6 text-base font-semibold'>
            Let it snow <Snowflake />
          </Button>
        </form>
      </div>
      <div className='relative mx-auto w-full max-w-[420px] -rotate-2'>
        <Globe />
        <span
          className={`absolute -top-3 left-1/2 -translate-x-1/2 rounded-full px-3 py-1 text-xs shadow bg-card/90 text-muted-foreground backdrop-blur`}
        >
          Example: @nabondance
        </span>
      </div>
    </div>
  );
}

// Same bar as the live Rewind: Image becomes Share on phones
function Actions({ className = '' }) {
  const seg =
    'flex h-10 items-center gap-2 px-4 text-sm hover:bg-muted max-sm:h-11 max-sm:flex-1 max-sm:justify-center';
  return (
    <div className={`mt-6 inline-flex divide-x overflow-hidden rounded-lg border bg-card max-sm:flex ${className}`}>
      <button type='button' className={`${seg} max-sm:hidden`}>
        <Download className='size-4' /> Image
      </button>
      <button type='button' className={`${seg} sm:hidden`}>
        <Share2 className='size-4' /> Share
      </button>
      <button type='button' className={seg}>
        <Film className='size-4' /> Video
      </button>
      <button type='button' className={seg}>
        <Link2 className='size-4' /> Link
      </button>
    </div>
  );
}

const LEGEND = [
  [Snowflake, 'Crystal snow', '853 badges, 12 golden flakes for superbadges'],
  [MountainSnow, '64% snow', '64% of the way to Double Star Ranger'],
  [Gem, 'Gold ring', 'All Star Ranger'],
  [Sparkles, 'Northern lights', 'certifications and stamps in March, June, October'],
  [TreePine, '6 wood rings', 'years since your first certification or stamp, in 2020'],
];

function Legend() {
  return (
    <details className='group mx-auto mt-8 max-w-md rounded-lg border bg-card/70 text-left text-sm backdrop-blur'>
      <summary className='flex cursor-pointer list-none items-center justify-between px-4 py-3 font-medium'>
        What&apos;s in your globe
        <ChevronDown className='size-4 transition group-open:rotate-180' />
      </summary>
      <ul className='space-y-2 px-4 pb-4'>
        {LEGEND.map(([Icon, title, text]) => (
          <li key={title} className='flex gap-2.5'>
            <Icon className='mt-0.5 size-4 shrink-0 text-rewind' />
            <span>
              <span className='font-medium'>{title}</span>
              <span className='text-muted-foreground'>: {text}</span>
            </span>
          </li>
        ))}
      </ul>
    </details>
  );
}

// Phones: a = the globe shrinks to keep the buttons on the first screen, b = the buttons stick to the bottom, c = neither
function Result({ brandFont, visitor, fit }) {
  const tight = fit === 'a';
  return (
    <div className='mx-auto max-w-xl text-center'>
      <h1 className={`${brandFont} text-3xl sm:text-4xl ${tight ? 'max-sm:text-[22px]' : ''}`}>
        {visitor ? "nabondance's 2026 Rewind" : 'Your 2026 Rewind is ready'}
      </h1>
      <p className={`mt-2 text-balance text-muted-foreground ${tight ? 'max-sm:mt-1 max-sm:text-sm' : ''}`}>
        Drag the globe sideways or press <Snowflake aria-label='the snowflake' className='inline size-4 align-[-2px]' />{' '}
        to make it snow.
      </p>
      <div
        className={`mx-auto mt-8 max-w-[560px] ${tight ? 'max-sm:mt-4 max-sm:max-w-[max(240px,calc((100svh-16.5rem)*0.8))]' : ''}`}
      >
        <Globe />
      </div>
      {visitor ? (
        <div className={`mt-8 ${tight ? 'max-sm:mt-4' : ''} ${fit === 'b' ? 'max-sm:sticky max-sm:bottom-4' : ''}`}>
          <Button size='lg' className='h-11 px-6 text-base font-semibold'>
            Make your own <Snowflake />
          </Button>
        </div>
      ) : (
        <>
          <Actions
            className={
              tight ? 'max-sm:mt-4' : fit === 'b' ? 'max-sm:sticky max-sm:bottom-4 max-sm:z-10 max-sm:shadow-lg' : ''
            }
          />
          <Legend />
          <button
            type='button'
            className='mt-6 block w-full text-sm underline max-sm:mt-4 max-sm:h-11 decoration-primary underline-offset-4'
          >
            Make another globe
          </button>
        </>
      )}
    </div>
  );
}

function Closed({ brandFont }) {
  return (
    <div className='grid items-center gap-12 md:grid-cols-[1fr_380px]'>
      <div>
        <p className={`flex items-center gap-2 text-sm font-medium text-rewind`}>
          <Snowflake className='size-4' /> Trailhead Rewind
        </p>
        <h1 className={`${brandFont} mt-3 text-4xl sm:text-5xl`}>
          The snow is resting <span className='whitespace-nowrap'>until December.</span>
        </h1>
        <p className={`mt-4 text-lg text-muted-foreground`}>
          Rewind 2027 opens on December 1, with every certification and stamp you earn this year.
        </p>
        <div className='mt-6 flex flex-wrap gap-3'>
          <Button size='lg' className='h-11 px-6 font-semibold' nativeButton={false} render={<a href='/home-draft' />}>
            Make a LinkedIn banner
          </Button>
        </div>
      </div>
      <div className='relative mx-auto w-full max-w-[380px] opacity-80 grayscale-[30%]'>
        <Globe />
        <span
          className={`absolute -top-3 left-1/2 -translate-x-1/2 rounded-full px-3 py-1 text-xs shadow bg-card/90 text-muted-foreground`}
        >
          Rewind 2026
        </span>
      </div>
    </div>
  );
}

export default function RewindDraft({ brandFont, stars }) {
  const [st, setSt] = useState('entry');
  const [fit, setFit] = useState('a');
  const result = st === 'result' || st === 'visitor';
  const body =
    st === 'entry' ? (
      <Entry brandFont={brandFont} />
    ) : st === 'closed' ? (
      <Closed brandFont={brandFont} />
    ) : (
      <Result brandFont={brandFont} visitor={st === 'visitor'} fit={fit} />
    );

  return (
    <Shell
      brandFont={brandFont}
      stars={stars}
      dots={false}
      content={1024}
      panel={
        <DraftPanel
          rows={[
            ['2. Result', fit, setFit, ['a', 'b', 'c']],
            ['State', st, setSt, ['entry', 'result', 'visitor', 'closed']],
          ]}
        />
      }
    >
      {/* Seasonal in both themes: winter dusk in light, night sky in dark */}
      <div className='rewind-season relative -mb-16 min-h-[calc(100svh-4rem)] overflow-clip pb-24'>
        <Snow />
        <main
          className={`relative mx-auto w-full max-w-5xl px-4 pt-16 max-sm:pt-8 sm:pt-20 ${result && fit === 'a' ? 'max-sm:pt-4' : ''}`}
        >
          {body}
        </main>
      </div>
    </Shell>
  );
}
