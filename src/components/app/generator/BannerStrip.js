'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import FadingBlurImage from '@/components/app/FadingBlurImage';
import usePageLoaded from '@/components/app/usePageLoaded';
import { Hint, LINK } from './controls';

const SIZES = '(max-width: 639px) 280px, 480px';
const SECONDS_PER_BANNER = 11;
// With fewer, the examples come after them
const ENOUGH_MEMBERS = 6;

// Where the loop starts, 0 to 1: drawn in the browser, since the page is prerendered, the same for everyone
let visitTurn;
const readTurn = () => (visitTurn ??= Math.random());
const noTurn = () => 0;
const neverChanges = () => () => {};

const turned = (list, turn) => {
  const start = Math.floor(turn * list.length);
  return [...list.slice(start), ...list.slice(0, start)];
};

function Banner({ src, alt, username, caption, preview, hold, early, onError }) {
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
          loading={early ? 'eager' : 'lazy'}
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
 * Banners sliding slowly in a loop: those of `members`, followed by the gallery `examples` while there are fewer than
 * ENOUGH_MEMBERS. Each visit starts at a random one, since few people stay until the last. It starts once the page is
 * loaded. With reduced motion, it stands still and is scrolled by hand.
 * @param {{ members: { src: string, username: string }[], examples: { src: string, alt: string, preview: string }[] }} props
 */
export default function BannerStrip({ members, examples }) {
  const loaded = usePageLoaded();
  const turn = useSyncExternalStore(neverChanges, readTurn, noTurn);
  // The cached page can still list a banner whose image was deleted
  const [missing, setMissing] = useState([]);
  const strip = useRef(null);
  // On its own, the browser loads each banner once it has slid into the strip: it would always come in blurred
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (!loaded) return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), {
      rootMargin: '400px',
    });
    observer.observe(strip.current);
    return () => observer.disconnect();
  }, [loaded]);
  const present = turned(members, turn).filter(({ src }) => !missing.includes(src));
  const membersOnly = present.length >= ENOUGH_MEMBERS;
  const shown = membersOnly ? present : [...present, ...turned(examples, turn)];

  const items = shown.map((banner) => (
    <Banner
      key={banner.src}
      {...banner}
      {...(banner.username && {
        alt: `LinkedIn banner of ${banner.username}`,
        onError: () => setMissing((current) => [...current, banner.src]),
      })}
      caption={members.length > 0}
      hold={!loaded}
      early={near}
    />
  ));
  return (
    <section aria-labelledby='banner-strip-title' className='mx-auto mt-20 w-full max-w-7xl text-center'>
      <div className='flex items-center justify-center gap-2'>
        <h2 id='banner-strip-title' className='text-xl font-semibold'>
          {membersOnly ? (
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
        <Hint about='Your banner here'>
          <p>
            Yours can be here too: verify your Trailhead profile in your account, then turn on{' '}
            <Link href='/account/trailhead' prefetch={false} className={LINK}>
              Showcase your banner
            </Link>
            .
          </p>
        </Hint>
      </div>
      {/* Its own background: the page's dots never sit behind a username or a fading banner */}
      <div className='mt-6 bg-background has-[[role=group]:focus-visible]:rounded-lg has-[[role=group]:focus-visible]:ring-2 has-[[role=group]:focus-visible]:ring-ring'>
        <div
          ref={strip}
          role='group'
          aria-labelledby='banner-strip-title'
          tabIndex={0}
          className='banner-strip overflow-hidden py-1 outline-none motion-reduce:overflow-x-auto'
        >
          <div
            data-moving={loaded || undefined}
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
