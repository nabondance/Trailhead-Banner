'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Heart } from 'lucide-react';

import { cn } from '@/lib/utils';
import bannerBackgrounds from '@/data/banners.json';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useMockAuth } from '@/components/mockup/mock-auth';

export default function BackgroundsPage() {
  const { user, favorites, toggleFavorite } = useMockAuth();
  const router = useRouter();
  const [filter, setFilter] = useState('all');

  const isFavorite = (src) => Boolean(user) && favorites.includes(src);
  const shown = filter === 'favorites' ? bannerBackgrounds.filter((bg) => isFavorite(bg.src)) : bannerBackgrounds;

  const onFavorite = (src) => {
    if (!user) {
      toast('Sign in to save favorite backgrounds', {
        action: { label: 'Sign in', onClick: () => router.push('/mockup/login') },
      });
      return;
    }
    toggleFavorite(src);
  };

  return (
    <div className='mx-auto max-w-6xl px-4 py-8'>
      <div className='flex flex-wrap items-end justify-between gap-4'>
        <div>
          <h1 className='text-2xl font-bold tracking-tight'>Background library</h1>
          <p className='text-sm text-muted-foreground'>
            {bannerBackgrounds.length} backgrounds sized for LinkedIn. Pick one to start a banner.
          </p>
        </div>
        <Tabs value={filter} onValueChange={setFilter}>
          <TabsList>
            <TabsTrigger value='all'>All</TabsTrigger>
            <TabsTrigger value='favorites'>
              <Heart /> Favorites
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {shown.length === 0 ? (
        <p className='mt-16 text-center text-muted-foreground'>
          {user ? 'No favorites yet — tap the heart on a background.' : 'Sign in to keep a list of favorites.'}
        </p>
      ) : (
        <div className='mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
          {shown.map((bg, index) => (
            <figure key={bg.src} className='group relative overflow-hidden rounded-xl border bg-card'>
              <Image
                src={bg.src}
                alt={bg.alt}
                width={792}
                height={198}
                unoptimized
                className='aspect-4/1 w-full bg-muted object-cover'
              />
              <figcaption className='flex items-center justify-between gap-2 px-3 py-2 text-sm'>
                <span className='truncate'>{bg.alt.replace(/ Background$/, '')}</span>
                <Button variant='ghost' size='xs' onClick={() => router.push('/mockup')}>
                  Use
                </Button>
              </figcaption>
              <button
                type='button'
                onClick={() => onFavorite(bg.src)}
                aria-label={isFavorite(bg.src) ? 'Remove from favorites' : 'Add to favorites'}
                aria-pressed={isFavorite(bg.src)}
                className='absolute top-2 right-2 rounded-full bg-background/85 p-1.5 shadow-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50'
              >
                <Heart className={cn('size-4', isFavorite(bg.src) && 'fill-destructive text-destructive')} />
              </button>
            </figure>
          ))}
        </div>
      )}
    </div>
  );
}
