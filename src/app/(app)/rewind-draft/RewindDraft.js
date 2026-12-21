'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Download, Film, Link2, Share2, Snowflake } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Shell, { DraftPanel } from '../home-draft/Shell';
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
          className='snowflake absolute -top-4 rounded-full bg-white'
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

function Entry({ night, brandFont }) {
  return (
    <div className='grid items-center gap-12 md:grid-cols-[1fr_420px]'>
      <div>
        <p className={`flex items-center gap-2 text-sm font-medium ${night ? 'text-rewind' : 'text-brand'}`}>
          <Snowflake className='size-4' /> Trailhead Rewind 2026
        </p>
        <h1 className={`${brandFont} mt-3 text-4xl sm:text-5xl`}>Your year on Trailhead, in a snow globe.</h1>
        <p className={`mt-4 text-lg ${night ? 'text-white/70' : 'text-muted-foreground'}`}>
          Fill a snow globe with your 2026 badges, certifications and stamps, shake it, and share it.
        </p>
        <p className={`mt-6 text-sm ${night ? 'text-white/70' : 'text-muted-foreground'}`}>
          <span className={`font-semibold ${night ? 'text-rewind' : 'text-brand'}`}>324</span> Rewinds of 2026 already
          shaken
        </p>
        <form className='mt-3 flex max-w-xl flex-col gap-2 sm:flex-row'>
          <Input
            placeholder='Trailhead username or profile URL'
            className={`h-11 flex-1 text-base ${night ? 'border-white/20 bg-white/10 text-white placeholder:text-white/50' : 'bg-card'}`}
          />
          <Button size='lg' className='h-11 px-6 text-base font-semibold'>
            Let it snow <Snowflake />
          </Button>
        </form>
      </div>
      <div className='relative mx-auto w-full max-w-[420px] -rotate-2'>
        <Globe />
        <span
          className={`absolute -top-3 left-1/2 -translate-x-1/2 rounded-full px-3 py-1 text-xs shadow ${night ? 'bg-white/10 text-white/80 backdrop-blur' : 'bg-card text-muted-foreground'}`}
        >
          Example: @nabondance
        </span>
      </div>
    </div>
  );
}

function Actions({ night }) {
  const seg = night
    ? 'border-white/15 bg-white/5 text-white hover:bg-white/10'
    : 'border-border bg-card hover:bg-muted';
  return (
    <div className='mt-6 flex flex-wrap justify-center gap-2'>
      {[
        [Download, 'Image'],
        [Film, 'Video'],
        [Link2, 'Copy link'],
        [Share2, 'Share'],
      ].map(([Icon, label]) => (
        <button
          key={label}
          type='button'
          className={`flex h-10 items-center gap-2 rounded-lg border px-4 text-sm ${seg}`}
        >
          <Icon className='size-4' /> {label}
        </button>
      ))}
    </div>
  );
}

function Result({ night, brandFont, visitor }) {
  return (
    <div className='mx-auto max-w-xl text-center'>
      <h1 className={`${brandFont} text-3xl sm:text-4xl`}>
        {visitor ? "nabondance's 2026 Rewind" : 'Your 2026 Rewind is ready'}
      </h1>
      <p className={`mt-2 ${night ? 'text-white/70' : 'text-muted-foreground'}`}>
        Drag the globe sideways or press ❄ to make it snow.
      </p>
      <div className='mx-auto mt-8 max-w-[560px]'>
        <Globe />
      </div>
      {visitor ? (
        <div className='mt-8'>
          <Button size='lg' className='h-11 px-6 text-base font-semibold'>
            Make your own <Snowflake />
          </Button>
        </div>
      ) : (
        <>
          <Actions night={night} />
          <p className={`mt-6 text-sm ${night ? 'text-white/60' : 'text-muted-foreground'}`}>
            Your personal link: <span className='font-mono'>thb.nabondance.me/rewind/2026/nabondance</span>
          </p>
          <button
            type='button'
            className={`mt-4 text-sm underline decoration-primary underline-offset-4 ${night ? 'text-white/80' : ''}`}
          >
            Make another one
          </button>
        </>
      )}
    </div>
  );
}

function Closed({ night, brandFont }) {
  return (
    <div className='grid items-center gap-12 md:grid-cols-[1fr_380px]'>
      <div>
        <p className={`flex items-center gap-2 text-sm font-medium ${night ? 'text-rewind' : 'text-brand'}`}>
          <Snowflake className='size-4' /> Trailhead Rewind
        </p>
        <h1 className={`${brandFont} mt-3 text-4xl sm:text-5xl`}>The snow is resting until December.</h1>
        <p className={`mt-4 text-lg ${night ? 'text-white/70' : 'text-muted-foreground'}`}>
          Rewind 2027 opens on December 1. Until then, keep earning badges: they all end up in your globe.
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
          className={`absolute -top-3 left-1/2 -translate-x-1/2 rounded-full px-3 py-1 text-xs shadow ${night ? 'bg-white/10 text-white/80' : 'bg-card text-muted-foreground'}`}
        >
          Last year&apos;s globes
        </span>
      </div>
    </div>
  );
}

export default function RewindDraft({ brandFont, stars }) {
  const [look, setLook] = useState('night');
  const [st, setSt] = useState('entry');
  const night = look === 'night';
  const body =
    st === 'entry' ? (
      <Entry night={night} brandFont={brandFont} />
    ) : st === 'closed' ? (
      <Closed night={night} brandFont={brandFont} />
    ) : (
      <Result night={night} brandFont={brandFont} visitor={st === 'visitor'} />
    );

  return (
    <Shell
      brandFont={brandFont}
      stars={stars}
      dots={!night}
      content={1024}
      panel={
        <DraftPanel
          rows={[
            ['Look', look, setLook, ['site', 'night']],
            ['State', st, setSt, ['entry', 'result', 'visitor', 'closed']],
          ]}
        />
      }
    >
      {night ? (
        <div className='rewind-night relative -mb-16 min-h-[calc(100svh-4rem)] overflow-hidden pb-24 text-white'>
          <Snow />
          <main className='relative mx-auto w-full max-w-5xl px-4 pt-16 sm:pt-20'>{body}</main>
        </div>
      ) : (
        <main className='mx-auto w-full max-w-5xl px-4 pt-16 sm:pt-20'>{body}</main>
      )}
    </Shell>
  );
}
