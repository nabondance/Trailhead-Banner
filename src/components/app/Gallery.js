'use client';

import { useRef, useState, useSyncExternalStore } from 'react';
import { Tabs } from '@base-ui/react/tabs';
import { ArrowDown, Heart, Sparkles } from 'lucide-react';
import { useSettled } from '@/utils/useSettled';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import BackgroundCard, { FavoriteButton, FavoritesError, heartClass, UseButton, generatorLink } from './BackgroundCard';
import useFavorites from './useFavorites';
import useLateModule from './useLateModule';
import useLateTrigger from './useLateTrigger';
import usePageLoaded from './usePageLoaded';

// The examples on a phone's first screen. Only the first is preloaded: React preloads every `loading='eager'` image, and
// they would all come before the page's own code. The next ones wait until the page is loaded. Lazy loading also keeps
// the closed tab from loading
const FIRST_SCREEN = 4;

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

const loadViewer = () => import('./BannerViewer');
const loadSignIn = () => import('./SignInPopover');

const tabClass =
  '-mb-px border-b-2 border-transparent py-2.5 font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring data-active:border-brand data-active:text-foreground max-sm:min-h-11';

const filterClass =
  'px-3! data-pressed:bg-primary/20 data-pressed:font-medium data-pressed:text-foreground max-sm:h-10';

export default function Gallery({ examples, backgrounds, proceduralStyles, previews, account }) {
  // null until hydrated: the server never sees the hash (.gallery-loading in app.css covers the wait)
  const tab = useSyncExternalStore(subscribeToHash, readTab, () => null);
  const pageLoaded = usePageLoaded();
  const [viewed, setViewed] = useState(null);
  const [viewerOpen, setViewerOpen] = useState(false);
  const viewedImage = useRef(null);
  const [viewer, wantViewer] = useLateModule(loadViewer);
  const { module: signIn, pressed: pressedHeart, focused: focusedHeart, early } = useLateTrigger(loadSignIn);
  // undefined for a moment: the page is prerendered, without the visitor
  const { signedIn, favorites: savedFavorites } = useSettled(account) ?? {};
  const { favorites, setFavorite, error } = useFavorites(savedFavorites);
  // The favorites when the filter was turned on, so a card stays there after its heart is removed by mistake
  const [filtered, setFiltered] = useState(null);
  const shown = filtered ? backgrounds.filter(({ src }) => filtered.includes(src)) : backgrounds;
  const heartFor = ({ src, alt }) => {
    if (!signedIn) {
      const id = `heart-${src}`;
      const heart = {
        id,
        'aria-label': `Add ${alt} to favorites`,
        className: heartClass,
        children: <Heart className='size-4' />,
      };
      if (signedIn === undefined) return <button type='button' disabled {...heart} />;
      if (signIn) return <signIn.SignInTrigger autoFocus={focusedHeart === id} {...heart} />;
      return <button aria-haspopup='dialog' {...early(id)} {...heart} />;
    }
    // Signed in but the favorites could not be read: no heart rather than a wrong one
    if (!savedFavorites) return null;
    return <FavoriteButton name={alt} on={favorites.includes(src)} onChange={(on) => setFavorite(src, on)} />;
  };
  // Not in the page the server sends: 40 more inline images would weigh on the examples, which show first
  const backgroundPreview = (src) => (tab === 'backgrounds' ? previews[src] : undefined);
  const view = (item, image) => {
    viewedImage.current = image;
    setViewed(item);
    wantViewer();
    setViewerOpen(true);
  };

  // Both panels stay in the page, so a link to #procedural lands on it. `hidden` is replaced by a class: .gallery-loading
  // could not override the attribute, which also comes a frame late, when both panels would shift the linked section
  const panel = (value) => ({
    value,
    keepMounted: true,
    hidden: false,
    tabIndex: -1,
    className: `mt-6 outline-none ${value === (tab ?? 'examples') ? '' : 'hidden'}`,
  });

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

        <Tabs.Panel {...panel('examples')}>
          <div className='grid gap-4 md:grid-cols-2'>
            {examples.map(({ id, description }, index) => (
              <BackgroundCard
                key={id}
                src={`/assets/examples/${id}.webp`}
                alt={`Example banner: ${description}`}
                name={description}
                use={generatorLink.example(id)}
                sizes={EXAMPLE_SIZES}
                preload={index === 0}
                preview={previews[`/assets/examples/${id}.webp`]}
                hold={index >= FIRST_SCREEN && !pageLoaded}
                onOpen={view}
              />
            ))}
          </div>
        </Tabs.Panel>

        <Tabs.Panel {...panel('backgrounds')}>
          {/* The scroll margin keeps a link to #backgrounds at the top of the page, title included */}
          <div id='backgrounds' className='scroll-mt-[100vh]'>
            <div className='mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 max-sm:mb-3'>
              {!filtered && (
                <a
                  href='#procedural'
                  className='inline-flex items-center gap-1.5 rounded-sm text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring max-sm:min-h-11'
                >
                  <Sparkles className='size-3.5 shrink-0 text-brand' />
                  Also {proceduralStyles.length} procedural styles
                  <ArrowDown className='size-3.5 shrink-0' />
                </a>
              )}
              {savedFavorites && (
                <ToggleGroup
                  aria-label='Backgrounds to show'
                  variant='outline'
                  spacing={0}
                  className='ml-auto max-sm:ml-0'
                  value={[filtered ? 'favorites' : 'all']}
                  onValueChange={([value]) => value && setFiltered(value === 'favorites' ? favorites : null)}
                >
                  <ToggleGroupItem value='all' className={filterClass}>
                    All
                  </ToggleGroupItem>
                  <ToggleGroupItem value='favorites' className={filterClass}>
                    <Heart /> Favorites ({favorites.length})
                  </ToggleGroupItem>
                </ToggleGroup>
              )}
            </div>
            {shown.length === 0 && (
              <p className='py-12 text-center text-sm text-muted-foreground'>
                No favorites yet. Tap the heart on a background to keep it.
              </p>
            )}
            <div className='grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3'>
              {shown.map(({ src, alt, credit }) => (
                <BackgroundCard
                  key={src}
                  compact
                  src={src}
                  alt={alt}
                  name={alt}
                  credit={credit}
                  use={generatorLink.background(src)}
                  sizes={BACKGROUND_SIZES}
                  preview={backgroundPreview(src)}
                  heart={heartFor({ src, alt })}
                  onOpen={view}
                />
              ))}
            </div>
            {!filtered && (
              <section id='procedural' className='mt-12 scroll-mt-24'>
                <h2 className='flex items-center gap-2 font-semibold'>
                  <Sparkles className='size-4 text-brand' /> Procedural styles
                </h2>
                <p className='mt-1 text-sm text-muted-foreground'>
                  Made from your Trailhead profile. Yours changes as you earn badges and certifications.
                </p>
                <div className='mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4'>
                  {proceduralStyles.map(({ id, name }) => (
                    <BackgroundCard
                      key={id}
                      compact
                      src={`/assets/procedural/${id}.webp`}
                      alt={`${name} procedural background`}
                      name={name}
                      use={generatorLink.procedural(id)}
                      sizes={PROCEDURAL_SIZES}
                      preview={backgroundPreview(`/assets/procedural/${id}.webp`)}
                      onOpen={view}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>
        </Tabs.Panel>
      </Tabs.Root>

      <FavoritesError>{error}</FavoritesError>

      {signIn && <signIn.default openedBy={pressedHeart} />}

      {viewer && (
        <viewer.default
          open={viewerOpen}
          onOpenChange={setViewerOpen}
          src={viewed?.src}
          title={viewed?.name}
          returnFocus={viewedImage}
        >
          {viewed?.credit && <span className='text-muted-foreground'>Credit: {viewed.credit}</span>}
          {viewed && <UseButton href={viewed.use} name={viewed.name} />}
        </viewer.default>
      )}
    </>
  );
}
