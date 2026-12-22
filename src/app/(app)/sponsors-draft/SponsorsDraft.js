'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Heart, Rocket, Server, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import sponsors from '@/data/sponsors.json';
import Shell, { DraftPanel } from '../home-draft/Shell';
import { PageHeader } from '../home-draft/Content';
import { PoweredByCard } from '../home-draft/HomeDraft';

const COVERS = [
  [Server, 'Hosting and data'],
  [Rocket, 'New features'],
  [Sparkles, 'Free for everyone'],
];

export default function SponsorsDraft({ brandFont, stars }) {
  const poweredBy = sponsors.filter((s) => s.tier === 'powered_by');
  const backers = sponsors.filter((s) => s.tier === 'sponsor');
  const [covers, setCovers] = useState('icons');
  return (
    <Shell
      brandFont={brandFont}
      stars={stars}
      content={1024}
      panel={<DraftPanel rows={[['What it pays for', covers, setCovers, ['icons', 'sentence', 'none']]]} />}
    >
      <main className='mx-auto w-full max-w-5xl px-4 pt-14'>
        <PageHeader brandFont={brandFont} eyebrow='Sponsors' title='Free and open source, thanks to them' />

        {poweredBy.map((s) => (
          <PoweredByCard key={s.name} s={s} className='mt-12' />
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

            {covers === 'icons' && (
              <ul className='mt-6 grid gap-3 sm:grid-cols-3'>
                {COVERS.map(([Icon, title]) => (
                  <li key={title} className='flex items-center gap-2'>
                    <Icon className='size-5 shrink-0 text-brand' />
                    <p className='font-medium'>{title}</p>
                  </li>
                ))}
              </ul>
            )}
            {covers === 'sentence' && (
              <p className='mt-3 text-muted-foreground'>
                Sponsorships pay for the hosting and the data, fund new features, and keep the site free for everyone.
              </p>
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
