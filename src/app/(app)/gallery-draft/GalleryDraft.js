'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { ArrowDown, ArrowRight, Heart, Maximize2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import banners from '@/data/banners.json';
import examples from '@/data/examples.json';
import { PROCEDURAL_STYLES } from '@/banner/procedural/styles';
import { PageHeader } from '../home-draft/Content';
import { BannerViewer } from '../home-draft/Phone';
import Shell, { DEMO_USER, DraftPanel } from '../home-draft/Shell';

const EXAMPLES = examples.examples.map((e) => ({
  id: e.id,
  src: `/assets/examples/${e.id}.webp`,
  title: e.description,
}));

const FIRST = 10;

function FavoriteButton({ signedIn, on, toggle }) {
  const heart = (
    <span
      className={`flex size-8 items-center justify-center rounded-full bg-background/85 shadow-sm backdrop-blur transition hover:scale-110 ${
        on ? 'text-brand' : 'text-foreground'
      }`}
    >
      <Heart className={`size-4 ${on ? 'fill-current' : ''}`} />
    </span>
  );
  if (signedIn)
    return (
      <button
        type='button'
        aria-label={on ? 'Remove from favorites' : 'Add to favorites'}
        onClick={toggle}
        className='relative block after:absolute after:-inset-1.5'
      >
        {heart}
      </button>
    );
  return (
    <Popover>
      <PopoverTrigger
        render={
          <button
            type='button'
            aria-label='Add to favorites'
            className='relative block after:absolute after:-inset-1.5'
          />
        }
      >
        {heart}
      </PopoverTrigger>
      <PopoverContent className='w-64 text-sm'>
        <p className='font-medium'>Keep your favorite backgrounds</p>
        <p className='mt-1 text-muted-foreground'>Sign in to save them and find them in the banner form.</p>
        <Button
          size='sm'
          className='mt-3 font-semibold max-sm:h-11 max-sm:px-4'
          nativeButton={false}
          render={<a href='/login-draft' />}
        >
          Sign in
        </Button>
      </PopoverContent>
    </Popover>
  );
}

// small: half width on phones, where the name and the heart fit but "Use" waits in the full-screen view
function Card({ src, title, meta, action, onOpen, fav, small, className = '' }) {
  return (
    <figure className={`overflow-hidden rounded-lg border bg-card ${className}`}>
      <div className='group relative'>
        <button type='button' onClick={onOpen} className='block w-full' aria-label={`Open ${title}`}>
          <Image src={src} alt={title} width={792} height={198} className='aspect-[4/1] w-full object-cover' />
          <span className='absolute bottom-2 left-2 flex size-7 items-center justify-center rounded-md bg-background/85 opacity-0 transition group-hover:opacity-100'>
            <Maximize2 className='size-3.5' />
          </span>
        </button>
        {fav && <div className={`absolute top-2 right-2 ${small ? 'max-sm:hidden' : ''}`}>{fav}</div>}
      </div>
      <figcaption
        className={`flex items-center justify-between gap-3 p-3 ${small ? 'max-sm:min-h-12 max-sm:gap-1 max-sm:py-1 max-sm:pr-1.5 max-sm:pl-2.5' : 'max-sm:py-1.5'}`}
      >
        <span className='min-w-0'>
          <span className={`text-sm max-sm:line-clamp-2 sm:block sm:truncate ${small ? 'max-sm:text-xs' : ''}`}>
            {small ? (
              <>
                <span className='sm:hidden'>{title.replace(/ Background\b/, '')}</span>
                <span className='max-sm:hidden'>{title}</span>
              </>
            ) : (
              title
            )}
          </span>
          {meta && (
            <span className={`block truncate text-xs text-muted-foreground ${small ? 'max-sm:hidden' : ''}`}>
              {meta}
            </span>
          )}
        </span>
        {small ? (
          <>
            <span className='max-sm:hidden'>{action}</span>
            <span className='shrink-0 sm:hidden'>{fav}</span>
          </>
        ) : (
          action
        )}
      </figcaption>
    </figure>
  );
}

const actionLink = (label, short = label) => (
  <a
    href='/home-draft'
    className='flex shrink-0 items-center gap-1 text-sm font-medium whitespace-nowrap underline decoration-primary underline-offset-4 max-sm:min-h-11'
  >
    <span className='max-sm:hidden'>{label}</span>
    <span className='sm:hidden'>{short}</span> <ArrowRight className='size-3.5' />
  </a>
);

export default function GalleryDraft({ brandFont, stars }) {
  const [user, setUser] = useState('in');
  const [tab, setTab] = useState('examples');
  const [filter, setFilter] = useState('all');
  const [favs, setFavs] = useState(new Set([banners[5].src, banners[3].src, banners[30]?.src]));
  const [viewed, setViewed] = useState(null);
  const [viewerOpen, setViewerOpen] = useState(false);
  const view = (item) => {
    setViewed(item);
    setViewerOpen(true);
  };
  const [list, setList] = useState('b');
  const [all, setAll] = useState(false);
  const signedIn = user === 'in';

  // The tab lives in the URL so /gallery#backgrounds (or #procedural) can be linked
  useEffect(() => {
    const read = () => {
      const h = location.hash.slice(1);
      if (h === 'backgrounds' || h === 'procedural') setTab('backgrounds');
      else if (h === 'examples') setTab('examples');
      if (h === 'procedural') setTimeout(() => document.getElementById('procedural')?.scrollIntoView(), 50);
    };
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);

  const pickTab = (id) => {
    setTab(id);
    history.replaceState(null, '', `#${id}`);
  };

  const toggleFav = (src) =>
    setFavs((prev) => {
      const next = new Set(prev);
      next.has(src) ? next.delete(src) : next.add(src);
      return next;
    });

  const bannersGrid = (
    <div className='grid gap-4 md:grid-cols-2'>
      {EXAMPLES.map((e) => (
        <Card
          key={e.id}
          src={e.src}
          title={e.title}
          onOpen={() => view(e)}
          action={actionLink('Use this style', 'Use')}
        />
      ))}
    </div>
  );

  const shown = banners.filter((b) => filter === 'all' || favs.has(b.src));
  const small = list === 'b';
  const folded = list === 'a' && !all && shown.length > FIRST;
  const backgroundsGrid = (
    <>
      <a
        href='#procedural'
        className='mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground max-sm:mb-2 max-sm:min-h-11'
      >
        <Sparkles className='size-3.5 shrink-0 text-brand' />
        <span>
          Also {PROCEDURAL_STYLES.length} procedural styles
          <span className='max-sm:hidden'>, drawn from your profile</span>
        </span>
        <ArrowDown className='size-3.5 shrink-0' />
      </a>
      <div className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-3 ${small ? 'max-sm:grid-cols-2 max-sm:gap-3' : ''}`}>
        {shown.map((b, i) => (
          <Card
            key={b.src}
            small={small}
            className={folded && i >= FIRST ? 'max-sm:hidden' : ''}
            src={b.src}
            title={b.alt}
            meta={b.credit && `Credit: ${b.credit}`}
            onOpen={() => view({ src: b.src, title: b.alt, credit: b.credit })}
            action={actionLink('Use')}
            fav={
              <FavoriteButton signedIn={signedIn} on={signedIn && favs.has(b.src)} toggle={() => toggleFav(b.src)} />
            }
          />
        ))}
      </div>
      {folded && (
        <Button variant='outline' onClick={() => setAll(true)} className='mt-4 h-11 w-full sm:hidden'>
          Show {shown.length - FIRST} more
        </Button>
      )}
      <div id='procedural' className='mt-12 scroll-mt-24'>
        <h3 className='flex items-center gap-2 font-semibold'>
          <Sparkles className='size-4 text-brand' /> Procedural styles
        </h3>
        <p className='mt-1 text-sm text-muted-foreground'>
          Made from your Trailhead profile. Yours changes as you earn badges and certifications.
        </p>
        <div
          className={`mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 ${small ? 'max-sm:grid-cols-2 max-sm:gap-3' : ''}`}
        >
          {PROCEDURAL_STYLES.map((p) => (
            <Card
              key={p.id}
              small={small}
              src={`/assets/procedural/${p.id}.webp`}
              title={p.name}
              onOpen={() => view({ src: `/assets/procedural/${p.id}.webp`, title: p.name })}
              action={actionLink('Use')}
            />
          ))}
        </div>
      </div>
    </>
  );

  const favFilter = signedIn && (
    <div className='flex rounded-lg border bg-card p-0.5 text-sm'>
      {[
        ['all', 'All'],
        ['favorites', `Favorites (${favs.size})`],
      ].map(([id, label]) => (
        <button
          key={id}
          type='button'
          onClick={() => setFilter(id)}
          className={`flex items-center gap-1.5 rounded-md px-3 py-1 max-sm:h-10 ${filter === id ? 'bg-muted font-medium' : 'text-muted-foreground'}`}
        >
          {id === 'favorites' && <Heart className='size-3.5' />} {label}
        </button>
      ))}
    </div>
  );

  return (
    <Shell
      brandFont={brandFont}
      stars={stars}
      content={1280}
      user={signedIn ? DEMO_USER : null}
      panel={
        <DraftPanel
          rows={[
            ['1. Backgrounds', list, setList, ['a', 'b', 'c']],
            ['User', user, setUser, ['out', 'in']],
          ]}
        />
      }
    >
      <main className='mx-auto w-full max-w-7xl px-4 pt-14 max-sm:pt-8'>
        <PageHeader brandFont={brandFont} title='Find the look for your banner' />

        <div className='mt-10 flex flex-wrap max-sm:mt-6 items-center justify-between gap-3 border-b'>
          <nav className='flex gap-6 text-sm'>
            {[
              ['examples', `Example banners (${EXAMPLES.length})`],
              ['backgrounds', `Backgrounds (${banners.length + PROCEDURAL_STYLES.length})`],
            ].map(([id, label]) => (
              <button
                key={id}
                type='button'
                onClick={() => pickTab(id)}
                className={`-mb-px border-b-2 py-2.5 max-sm:min-h-11 ${tab === id ? 'border-brand font-medium' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
              >
                {label}
              </button>
            ))}
          </nav>
          {tab === 'backgrounds' && <div className='pb-2'>{favFilter}</div>}
        </div>
        <div className='mt-6'>{tab === 'examples' ? bannersGrid : backgroundsGrid}</div>
      </main>

      <BannerViewer
        open={viewerOpen}
        onOpenChange={setViewerOpen}
        src={viewed?.src}
        title={viewed?.title}
        action={
          <>
            {viewed?.credit && <span className='text-muted-foreground sm:hidden'>Credit: {viewed.credit}</span>}
            {actionLink('Use')}
          </>
        }
      />
    </Shell>
  );
}
