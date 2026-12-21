'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Heart, Server, Sparkles, Timer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import sponsors from '@/data/sponsors.json';
import Shell, { DraftPanel } from '../home-draft/Shell';
import { PageHeader } from '../home-draft/Content';

const THINK2_LINES = {
  tagline: 'AI agents at work, your teams on what matters.',
  partner: 'Your partner for the agentic enterprise: Salesforce, Slack, Claude.',
  free: 'Keeps Trailhead Banner free: no ads, no cookies, no data selling.',
};

function PoweredBy({ s, look, line }) {
  const frame = 'mt-12 block overflow-hidden rounded-2xl border bg-card hover:border-primary';
  if (look === 'strip')
    return (
      <a href={s.url} target='_blank' rel='noopener noreferrer' className={frame}>
        <p className='px-5 pt-4 text-xs tracking-widest text-muted-foreground uppercase'>Powered by</p>
        <div className='relative mt-3 h-56'>
          <Image src={s.image} alt={s.name} fill className='object-contain py-4' unoptimized />
        </div>
      </a>
    );
  if (look === 'logo')
    return (
      <a href={s.url} target='_blank' rel='noopener noreferrer' className='mt-12 block text-center'>
        <p className='text-xs tracking-widest text-muted-foreground uppercase'>Powered by</p>
        <Image src={s.image} alt={s.name} width={200} height={175} className='mx-auto mt-4' unoptimized />
      </a>
    );
  return (
    <a href={s.url} target='_blank' rel='noopener noreferrer' className={`${frame} flex items-center gap-6 p-5 sm:p-6`}>
      <Image src={s.image} alt='' width={120} height={105} className='shrink-0' unoptimized />
      <span>
        <span className='block text-xs tracking-widest text-muted-foreground uppercase'>Powered by</span>
        <span className='mt-1 block text-2xl font-semibold'>{s.name}</span>
        <span className='mt-1 block text-muted-foreground'>{THINK2_LINES[line]}</span>
      </span>
    </a>
  );
}

const COVERS = [
  [Server, 'Hosting and data', 'Servers, the banner cache and the database behind every generation.'],
  [Timer, 'Time', 'New banner options, Trailhead API changes, Rewind every December.'],
  [Sparkles, 'Free for everyone', 'No paywall, no ads: sponsors keep it that way.'],
];

export default function SponsorsDraft({ brandFont, stars }) {
  const poweredBy = sponsors.filter((s) => s.tier === 'powered_by');
  const backers = sponsors.filter((s) => s.tier === 'sponsor');
  const [look, setLook] = useState('card');
  const [line, setLine] = useState('free');
  const [nameCard, setNameCard] = useState('keep');
  const [pitch, setPitch] = useState('titles');
  return (
    <Shell
      brandFont={brandFont}
      stars={stars}
      content={1024}
      panel={
        <DraftPanel
          rows={[
            ['Powered', look, setLook, ['strip', 'card', 'logo']],
            ['Line', line, setLine, ['tagline', 'partner', 'free']],
            ['Name card', nameCard, setNameCard, ['keep', 'remove']],
            ['Pitch', pitch, setPitch, ['full', 'titles', 'none']],
          ]}
        />
      }
    >
      <main className='mx-auto w-full max-w-5xl px-4 pt-14'>
        <PageHeader brandFont={brandFont} eyebrow='Sponsors' title='Free and open source, thanks to them' />

        {poweredBy.map((s) => (
          <PoweredBy key={s.name} s={s} look={look} line={line} />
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
            {nameCard === 'keep' && (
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
            )}
          </div>
        </section>

        <section className='mt-16 grid gap-8 rounded-2xl border bg-card p-6 md:grid-cols-[1fr_auto] md:items-center md:p-8'>
          <div>
            <h2 className={`${brandFont} text-2xl`}>Love Trailhead Banner? Put your name on it.</h2>
            {pitch !== 'none' && (
              <ul className={`mt-6 grid sm:grid-cols-3 ${pitch === 'titles' ? 'gap-3' : 'gap-4'}`}>
                {COVERS.map(([Icon, title, text]) => (
                  <li key={title} className={pitch === 'titles' ? 'flex items-center gap-2' : ''}>
                    <Icon className='size-5 shrink-0 text-brand' />
                    <p className={pitch === 'titles' ? 'font-medium' : 'mt-2 font-medium'}>{title}</p>
                    {pitch === 'full' && <p className='mt-1 text-sm text-muted-foreground'>{text}</p>}
                  </li>
                ))}
              </ul>
            )}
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
