'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Heart, Maximize2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const heartClass =
  'relative flex size-8 shrink-0 items-center justify-center rounded-full bg-background/85 shadow-sm backdrop-blur transition outline-none after:absolute after:-inset-1.5 hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none sm:absolute sm:top-2 sm:right-2';

export function FavoriteButton({ name, on, onChange }) {
  return (
    <button
      type='button'
      aria-label={`${on ? 'Remove' : 'Add'} ${name} ${on ? 'from' : 'to'} favorites`}
      onClick={() => onChange(!on)}
      className={`${heartClass} ${on ? 'text-brand' : ''}`}
    >
      <Heart className={`size-4 ${on ? 'fill-current' : ''}`} />
    </button>
  );
}

export function FavoritesError({ children }) {
  return (
    <p
      role='alert'
      className='fixed inset-x-4 bottom-4 z-50 mx-auto w-fit rounded-lg border border-destructive/40 bg-popover px-4 py-3 text-sm shadow-lg empty:hidden'
    >
      {children}
    </p>
  );
}

/** Where a gallery card leads: the generator with that look filled in (read by getGeneratorStart). */
export const generatorLink = {
  background: (src) => `/?bg=${encodeURIComponent(src.split('/').pop())}`,
  procedural: (id) => `/?procedural=${id}`,
  example: (id) => `/?preset=${id}`,
};

export function UseButton({ href, name, className = '' }) {
  return (
    <Button
      variant='outline'
      size='sm'
      nativeButton={false}
      // One page for search engines, whatever the look
      render={<Link href={href} prefetch={false} rel='nofollow' />}
      aria-label={`Use ${name}`}
      className={`bg-card font-semibold max-sm:h-11 max-sm:px-4 max-sm:text-sm ${className}`}
    >
      Use
    </Button>
  );
}

/**
 * `use` is a `generatorLink`. `compact`: half the screen wide on phones, where only the name and the heart fit; "Use" is in
 * the full-screen view. `hold`: on phones, the image doesn't load yet (browsers load lazy images from far below the screen).
 * `preview`: a tiny copy, blurred while the image loads.
 */
export default function BackgroundCard({
  src,
  alt,
  name,
  credit,
  use,
  sizes,
  preload,
  preview,
  hold,
  compact,
  heart,
  onOpen,
}) {
  return (
    <figure className='relative overflow-hidden rounded-lg border bg-card has-[[data-image]:focus-visible]:ring-2 has-[[data-image]:focus-visible]:ring-ring'>
      <button
        type='button'
        data-image
        aria-label={`View ${name} full screen`}
        onClick={(event) => onOpen({ src, name, credit, use }, event.currentTarget)}
        className='group relative block aspect-[4/1] w-full cursor-zoom-in outline-none'
      >
        <Image
          src={src}
          alt={alt}
          width={1584}
          height={396}
          sizes={sizes}
          {...(preview && { placeholder: 'blur', blurDataURL: preview })}
          {...(preload && { preload, fetchPriority: 'high' })}
          className={`aspect-[4/1] w-full object-cover ${hold ? 'max-md:hidden' : ''}`}
        />
        <span className='pointer-events-none absolute bottom-2 left-2 flex size-7 items-center justify-center rounded-md bg-background/85 opacity-0 transition group-hover:opacity-100 max-sm:hidden'>
          <Maximize2 className='size-3.5' />
        </span>
      </button>
      <figcaption
        className={
          compact
            ? 'flex items-center justify-between gap-3 p-3 max-sm:min-h-12 max-sm:gap-2 max-sm:py-1 max-sm:pr-2 max-sm:pl-2.5'
            : 'flex items-center justify-between gap-3 p-3 text-sm text-pretty max-sm:py-2'
        }
      >
        {compact ? (
          <span className='min-w-0 text-sm max-sm:text-xs'>
            <span className='sm:hidden'>{name.replace(/ Background\b/, '')}</span>
            <span className='max-sm:hidden'>{name}</span>
            {credit && <span className='block text-xs text-muted-foreground max-sm:hidden'>Credit: {credit}</span>}
          </span>
        ) : (
          name
        )}
        {use && <UseButton href={use} name={name} className={compact ? 'max-sm:hidden' : ''} />}
        {heart}
      </figcaption>
    </figure>
  );
}
