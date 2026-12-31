'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Pause, Play } from 'lucide-react';
import FadingBlurImage from '@/components/app/FadingBlurImage';
import usePageLoaded from '@/components/app/usePageLoaded';
import { Button } from '@/components/ui/button';

const SIZES = '(max-width: 639px) 280px, 480px';
const SECONDS_PER_BANNER = 14;
// Fewer are not as wide as the strip, and the loop would show a gap
const FEWEST = 3;

function Banner({ src, alt, username, caption, preview, hold, onError }) {
  return (
    <li className='w-70 shrink-0 pr-4 box-content sm:w-120 sm:pr-5'>
      <div className='relative aspect-[4/1] overflow-hidden rounded-lg border bg-muted'>
        <FadingBlurImage
          src={src}
          alt={alt}
          width={1584}
          height={396}
          sizes={SIZES}
          preview={preview}
          // A member's image is small already, and the optimizer would keep a copy of it once it is deleted
          unoptimized={Boolean(username)}
          onError={onError}
          className={`size-full object-cover ${hold ? 'max-md:hidden' : ''}`}
        />
      </div>
      {caption && (
        <p aria-hidden='true' className='mt-2 h-5 truncate text-sm text-muted-foreground'>
          {username}
        </p>
      )}
    </li>
  );
}

/**
 * Banners sliding slowly in a loop: those of `members`, or the gallery `examples` when there are none, or when too few of
 * their images load. It starts once the page is loaded. With reduced motion, it stands still and is scrolled by hand.
 * @param {{ members: { src: string, username: string }[], examples: { src: string, alt: string, preview: string }[] }} props
 */
export default function BannerStrip({ members, examples }) {
  const loaded = usePageLoaded();
  const [paused, setPaused] = useState(false);
  // The cached page can still list a banner whose image was deleted
  const [missing, setMissing] = useState([]);
  const present = members.filter(({ src }) => !missing.includes(src));
  const withMembers = present.length >= FEWEST;
  const shown = withMembers ? present : examples;

  const items = shown.map((banner) => (
    <Banner
      key={banner.src}
      {...banner}
      {...(withMembers && {
        alt: `LinkedIn banner of ${banner.username}`,
        onError: () => setMissing((current) => [...current, banner.src]),
      })}
      // The examples keep the place of the usernames they replace
      caption={members.length > 0}
      hold={!loaded}
    />
  ));
  return (
    <section aria-labelledby='banner-strip-title' className='mx-auto mt-20 w-full max-w-7xl text-center'>
      <div className='relative mx-auto w-fit'>
        <h2 id='banner-strip-title' className='text-xl font-semibold'>
          {withMembers ? (
            'Banners of the week'
          ) : (
            <Link
              href='/gallery'
              className='relative rounded-sm underline decoration-primary underline-offset-4 outline-none after:absolute after:inset-x-0 after:-inset-y-2 focus-visible:ring-2 focus-visible:ring-ring'
            >
              Example banners
            </Link>
          )}
        </h2>
        <Button
          variant='ghost'
          size='icon'
          onClick={() => setPaused(!paused)}
          aria-label={paused ? 'Play the banners' : 'Pause the banners'}
          className='absolute inset-y-0 left-full my-auto ml-1 text-muted-foreground after:absolute after:-inset-1.5 motion-reduce:hidden'
        >
          {paused ? <Play /> : <Pause />}
        </Button>
      </div>
      {/* Its own background: the page's dots never sit behind a username or a fading banner */}
      <div className='mt-6 bg-background has-[[role=group]:focus-visible]:rounded-lg has-[[role=group]:focus-visible]:ring-2 has-[[role=group]:focus-visible]:ring-ring'>
        <div
          role='group'
          aria-labelledby='banner-strip-title'
          tabIndex={0}
          className='banner-strip overflow-hidden py-1 outline-none motion-reduce:overflow-x-auto'
        >
          <div
            data-moving={loaded || undefined}
            data-paused={paused || undefined}
            style={{ animationDuration: `${shown.length * SECONDS_PER_BANNER}s` }}
            className='banner-strip-track flex w-max'
          >
            <ul className='flex'>{items}</ul>
            {loaded && (
              <ul aria-hidden='true' className='flex motion-reduce:hidden'>
                {items}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
