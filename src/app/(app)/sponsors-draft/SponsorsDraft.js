'use client';

import Image from 'next/image';
import { Heart, Server, Sparkles, Timer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import sponsors from '@/data/sponsors.json';
import Shell from '../home-draft/Shell';
import { PageHeader } from '../home-draft/Content';

const COVERS = [
  [Server, 'Hosting and data', 'Servers, the banner cache and the database behind every generation.'],
  [Timer, 'Time', 'New banner options, Trailhead API changes, Rewind every December.'],
  [Sparkles, 'Free for everyone', 'No paywall, no ads: sponsors keep it that way.'],
];

export default function SponsorsDraft({ brandFont, stars }) {
  const poweredBy = sponsors.filter((s) => s.tier === 'powered_by');
  const backers = sponsors.filter((s) => s.tier === 'sponsor');
  return (
    <Shell brandFont={brandFont} stars={stars} content={1024}>
      <main className='mx-auto w-full max-w-5xl px-4 pt-14'>
        <PageHeader
          brandFont={brandFont}
          eyebrow='Sponsors'
          title='Free and open source, thanks to them'
          intro='Trailhead Banner costs nothing to use. These companies and people cover what it costs to run.'
        />

        {poweredBy.map((s) => (
          <a
            key={s.name}
            href={s.url}
            target='_blank'
            rel='noopener noreferrer'
            className='mt-12 block overflow-hidden rounded-2xl border bg-card hover:border-primary'
          >
            <div className='flex items-center justify-between px-5 pt-4 text-xs tracking-widest text-muted-foreground uppercase'>
              Powered by <span className='normal-case tracking-normal'>{s.name}</span>
            </div>
            <div className='relative mt-3 aspect-[4/1]'>
              <Image src={s.image} alt={s.name} fill className='object-cover' unoptimized />
            </div>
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
            <ul className='mt-6 grid gap-4 sm:grid-cols-3'>
              {COVERS.map(([Icon, title, text]) => (
                <li key={title}>
                  <Icon className='size-5 text-brand' />
                  <p className='mt-2 font-medium'>{title}</p>
                  <p className='mt-1 text-sm text-muted-foreground'>{text}</p>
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
