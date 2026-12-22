'use client';

import { useRef, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { Popover as PopoverPrimitive } from '@base-ui/react/popover';
import { Tabs } from '@base-ui/react/tabs';
import { ArrowDown, Heart, Maximize2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from '@/components/ui/popover';
import BannerViewer from './BannerViewer';

// The examples on a phone's first screen. Every other image loads as it comes into view, which is also what keeps
// the closed tab from loading
const EAGER_EXAMPLES = 4;

// Displayed widths, so a phone doesn't download images twice as wide as they are shown
const EXAMPLE_SIZES = '(max-width: 767px) calc(100vw - 34px), (max-width: 1279px) calc(50vw - 26px), 614px';
const BACKGROUND_SIZES = '(max-width: 1023px) calc(50vw - 24px), (max-width: 1279px) calc(33vw - 21px), 403px';
const PROCEDURAL_SIZES = '(max-width: 1023px) calc(50vw - 24px), (max-width: 1279px) calc(25vw - 22px), 298px';

// The tab lives in the URL hash. Anything else opens the examples, #banners (the old name) included
const readTab = () => (['#backgrounds', '#procedural'].includes(location.hash) ? 'backgrounds' : 'examples');

const subscribeToHash = (onChange) => {
  addEventListener('hashchange', onChange);
  return () => removeEventListener('hashchange', onChange);
};

const openTab = (tab) => {
  // Not location.hash, which would scroll. pushState is silent, so tell the hash readers
  history.pushState(null, '', `#${tab}`);
  dispatchEvent(new HashChangeEvent('hashchange'));
};

// One popover shared by all the hearts
const signInPopover = PopoverPrimitive.createHandle();

function FavoriteButton({ name }) {
  return (
    <PopoverTrigger
      handle={signInPopover}
      aria-label={`Add ${name} to favorites`}
      className='relative flex size-8 shrink-0 items-center justify-center rounded-full bg-background/85 shadow-sm backdrop-blur transition outline-none after:absolute after:-inset-1.5 hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none sm:absolute sm:top-2 sm:right-2'
    >
      <Heart className='size-4' />
    </PopoverTrigger>
  );
}

// `compact`: half the screen wide on phones, where only the name and the heart fit
function Card({ src, alt, name, credit, sizes, eager, compact, favorite, onOpen }) {
  return (
    <figure className='relative overflow-hidden rounded-lg border bg-card has-[[data-image]:focus-visible]:ring-2 has-[[data-image]:focus-visible]:ring-ring'>
      <button
        type='button'
        data-image
        aria-label={`View ${name} full screen`}
        onClick={(event) => onOpen({ src, name, credit }, event.currentTarget)}
        className='group relative block w-full cursor-zoom-in outline-none'
      >
        <Image
          src={src}
          alt={alt}
          width={1584}
          height={396}
          sizes={sizes}
          loading={eager ? 'eager' : 'lazy'}
          className='aspect-[4/1] w-full object-cover'
        />
        <span className='pointer-events-none absolute bottom-2 left-2 flex size-7 items-center justify-center rounded-md bg-background/85 opacity-0 transition group-hover:opacity-100 max-sm:hidden'>
          <Maximize2 className='size-3.5' />
        </span>
      </button>
      <figcaption
        className={
          compact
            ? 'flex items-center justify-between gap-3 p-3 max-sm:min-h-12 max-sm:gap-2 max-sm:py-1 max-sm:pr-2 max-sm:pl-2.5'
            : 'p-3 text-sm text-pretty'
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
        {favorite && <FavoriteButton name={name} />}
      </figcaption>
    </figure>
  );
}

const tabClass =
  '-mb-px border-b-2 border-transparent py-2.5 font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring data-active:border-brand data-active:text-foreground max-sm:min-h-11';

export default function Gallery({ examples, backgrounds, proceduralStyles, showFavorites }) {
  // null until hydrated: the server never sees the hash (.gallery-loading in app.css covers the wait)
  const tab = useSyncExternalStore(subscribeToHash, readTab, () => null);
  const [viewed, setViewed] = useState(null);
  const [viewerOpen, setViewerOpen] = useState(false);
  const viewedImage = useRef(null);
  const view = (item, image) => {
    viewedImage.current = image;
    setViewed(item);
    setViewerOpen(true);
  };

  // Both panels stay in the page, so a link to #procedural lands on it. `hidden` is replaced by a class because
  // .gallery-loading could not override the attribute
  const panel = { keepMounted: true, hidden: false, tabIndex: -1, className: 'mt-6 outline-none data-hidden:hidden' };

  return (
    <>
      <Tabs.Root
        value={tab ?? 'examples'}
        onValueChange={openTab}
        className={`mt-6 sm:mt-10 ${tab ? '' : 'gallery-loading'}`}
      >
        <Tabs.List aria-label='Gallery' className='flex gap-6 border-b text-sm'>
          <Tabs.Tab value='examples' className={tabClass}>
            Example banners ({examples.length})
          </Tabs.Tab>
          <Tabs.Tab value='backgrounds' className={tabClass}>
            Backgrounds ({backgrounds.length + proceduralStyles.length})
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value='examples' {...panel}>
          <div className='grid gap-4 md:grid-cols-2'>
            {examples.map(({ id, description }, index) => (
              <Card
                key={id}
                src={`/assets/examples/${id}.webp`}
                alt={`Example banner: ${description}`}
                name={description}
                sizes={EXAMPLE_SIZES}
                eager={index < EAGER_EXAMPLES}
                onOpen={view}
              />
            ))}
          </div>
        </Tabs.Panel>

        <Tabs.Panel value='backgrounds' {...panel}>
          {/* The scroll margin keeps a link to #backgrounds at the top of the page, title included */}
          <div id='backgrounds' className='scroll-mt-[100vh]'>
            <a
              href='#procedural'
              className='mb-4 inline-flex items-center gap-1.5 rounded-sm text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring max-sm:mb-2 max-sm:min-h-11'
            >
              <Sparkles className='size-3.5 shrink-0 text-brand' />
              Also {proceduralStyles.length} procedural styles
              <ArrowDown className='size-3.5 shrink-0' />
            </a>
            <div className='grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3'>
              {backgrounds.map(({ src, alt, credit }) => (
                <Card
                  key={src}
                  compact
                  src={src}
                  alt={alt}
                  name={alt}
                  credit={credit}
                  sizes={BACKGROUND_SIZES}
                  favorite={showFavorites}
                  onOpen={view}
                />
              ))}
            </div>
            <section id='procedural' className='mt-12 scroll-mt-24'>
              <h2 className='flex items-center gap-2 font-semibold'>
                <Sparkles className='size-4 text-brand' /> Procedural styles
              </h2>
              <p className='mt-1 text-sm text-muted-foreground'>
                Made from your Trailhead profile. Yours changes as you earn badges and certifications.
              </p>
              <div className='mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4'>
                {proceduralStyles.map(({ id, name }) => (
                  <Card
                    key={id}
                    compact
                    src={`/assets/procedural/${id}.webp`}
                    alt={`${name} procedural background`}
                    name={name}
                    sizes={PROCEDURAL_SIZES}
                    onOpen={view}
                  />
                ))}
              </div>
            </section>
          </div>
        </Tabs.Panel>
      </Tabs.Root>

      <Popover handle={signInPopover}>
        <PopoverContent className='w-64 items-start gap-3 p-4'>
          <PopoverTitle>Sign in to keep your favorites</PopoverTitle>
          <Button
            nativeButton={false}
            render={<a href={`/login?next=${encodeURIComponent('/gallery#backgrounds')}`} />}
            className='font-semibold max-sm:h-11 max-sm:px-4'
          >
            Sign in
          </Button>
        </PopoverContent>
      </Popover>

      <BannerViewer
        open={viewerOpen}
        onOpenChange={setViewerOpen}
        src={viewed?.src}
        title={viewed?.name}
        returnFocus={viewedImage}
      >
        {viewed?.credit && <span className='text-muted-foreground'>Credit: {viewed.credit}</span>}
      </BannerViewer>
    </>
  );
}
