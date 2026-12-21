'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Heart, Rocket, Server, Sparkles, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import sponsors from '@/data/sponsors.json';
import Shell, { DraftPanel } from '../home-draft/Shell';
import { PageHeader } from '../home-draft/Content';

// Inverted corner so the tab looks cut out of the card
const notch = (pos) =>
  `pointer-events-none absolute size-4 ${pos} bg-[radial-gradient(circle_at_100%_100%,transparent_15.5px,var(--background)_16px)]`;

function PoweredLabel({ look }) {
  if (look === 'tab')
    return (
      <span className='absolute -top-px -left-px rounded-br-2xl bg-background pt-[7px] pr-4 pb-1.5 pl-[5px] text-[11px] font-medium tracking-widest text-muted-foreground uppercase'>
        Powered by
        <span className={notch('top-0 -right-4')} />
        <span className={notch('-bottom-4 left-0')} />
      </span>
    );
  if (look === 'ribbon')
    return (
      <span className='absolute top-6 -left-11 w-44 -rotate-45 bg-brand py-1 text-center text-[10px] font-semibold tracking-[0.2em] text-white uppercase shadow-md'>
        Powered by
      </span>
    );
  if (look === 'gradient')
    return (
      <span className='absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-gradient-to-r from-brand to-primary px-3 py-1 text-xs font-semibold tracking-widest text-white uppercase shadow-md'>
        <Zap className='size-3.5 fill-current' /> Powered by
      </span>
    );
  return (
    <span className='absolute top-3 left-3 rounded-full bg-white/90 px-3 py-1 text-xs tracking-widest text-slate-600 uppercase shadow-sm ring-1 ring-black/5 backdrop-blur'>
      Powered by
    </span>
  );
}

const COVERS = [
  [Server, 'Hosting and data'],
  [Rocket, 'New features'],
  [Sparkles, 'Free for everyone'],
];

export default function SponsorsDraft({ brandFont, stars }) {
  const poweredBy = sponsors.filter((s) => s.tier === 'powered_by');
  const backers = sponsors.filter((s) => s.tier === 'sponsor');
  const [label, setLabel] = useState('tab');
  return (
    <Shell
      brandFont={brandFont}
      stars={stars}
      content={1024}
      panel={<DraftPanel rows={[['Label', label, setLabel, ['pill', 'tab', 'ribbon', 'gradient']]]} />}
    >
      <main className='mx-auto w-full max-w-5xl px-4 pt-14'>
        <PageHeader brandFont={brandFont} eyebrow='Sponsors' title='Free and open source, thanks to them' />

        {poweredBy.map((s) => (
          <a
            key={s.name}
            href={s.url}
            target='_blank'
            rel='noopener noreferrer'
            className={`relative mt-12 block aspect-[4/1] overflow-hidden rounded-2xl bg-white ${label === 'tab' ? 'hover:ring-2 hover:ring-primary' : 'border hover:border-primary'}`}
          >
            <Image src={s.image} alt={s.name} fill className='object-cover' unoptimized />
            <PoweredLabel look={label} />
          </a>
        ))}

        <section className='mt-12'>
          <h2 className='text-xl font-semibold'>Sponsors</h2>
          <div className='mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4'>
            {backers.map((s) => (
              <a
                key={s.name}
                href={s.url}
                target='_blank'
                rel='noopener noreferrer'
                className='flex items-center gap-3 rounded-xl border bg-card p-4 hover:border-primary'
              >
                <Image src={s.image} alt='' width={44} height={44} className='rounded-full' unoptimized />
                <span>
                  <span className='block font-medium'>{s.name}</span>
                  <span className='block text-xs text-muted-foreground'>@{s.username}</span>
                </span>
              </a>
            ))}

            <a
              href='https://github.com/sponsors/nabondance'
              target='_blank'
              rel='noopener noreferrer'
              className='flex items-center gap-3 rounded-xl border border-dashed p-4 text-muted-foreground hover:border-primary hover:text-foreground'
            >
              <span className='flex size-11 items-center justify-center rounded-full border border-dashed'>
                <Heart className='size-4' />
              </span>
              Your name here
            </a>
          </div>
        </section>

        <section className='mt-16 grid gap-8 rounded-2xl border bg-card p-6 md:grid-cols-[1fr_auto] md:items-center md:p-8'>
          <div>
            <h2 className={`${brandFont} text-2xl`}>Love Trailhead Banner? Put your name on it.</h2>

            <ul className='mt-6 grid gap-3 sm:grid-cols-3'>
              {COVERS.map(([Icon, title]) => (
                <li key={title} className='flex items-center gap-2'>
                  <Icon className='size-5 shrink-0 text-brand' />
                  <p className='font-medium'>{title}</p>
                </li>
              ))}
            </ul>
          </div>
          <Button
            size='lg'
            className='h-11 px-6 text-base font-semibold'
            nativeButton={false}
            render={<a href='https://github.com/sponsors/nabondance' target='_blank' rel='noopener noreferrer' />}
          >
            <Heart /> Become a sponsor
          </Button>
        </section>
      </main>
    </Shell>
  );
}
