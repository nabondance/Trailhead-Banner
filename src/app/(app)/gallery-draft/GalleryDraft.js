'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { ArrowDown, ArrowRight, Heart, Maximize2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import banners from '@/data/banners.json';
import examples from '@/data/examples.json';
import { PROCEDURAL_STYLES } from '@/banner/procedural/styles';
import { PageHeader } from '../home-draft/Content';
import Shell, { DEMO_USER, DraftPanel } from '../home-draft/Shell';

const EXAMPLES = examples.examples.map((e) => ({
  id: e.id,
  src: `/assets/examples/${e.id}.webp`,
  title: e.description,
}));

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
      <button type='button' aria-label={on ? 'Remove from favorites' : 'Add to favorites'} onClick={toggle}>
        {heart}
      </button>
    );
  return (
    <Popover>
      <PopoverTrigger render={<button type='button' aria-label='Add to favorites' />}>{heart}</PopoverTrigger>
      <PopoverContent className='w-64 text-sm'>
        <p className='font-medium'>Keep your favorite backgrounds</p>
        <p className='mt-1 text-muted-foreground'>Sign in to save them and find them in the banner form.</p>
        <Button size='sm' className='mt-3 font-semibold' nativeButton={false} render={<a href='/login-draft' />}>
          Sign in
        </Button>
      </PopoverContent>
    </Popover>
  );
}

function Card({ src, title, meta, action, onOpen, fav }) {
  return (
    <figure className='overflow-hidden rounded-lg border bg-card'>
      <div className='group relative'>
        <button type='button' onClick={onOpen} className='block w-full' aria-label={`Open ${title}`}>
          <Image src={src} alt={title} width={792} height={198} className='aspect-[4/1] w-full object-cover' />
          <span className='absolute bottom-2 left-2 flex size-7 items-center justify-center rounded-md bg-background/85 opacity-0 transition group-hover:opacity-100'>
            <Maximize2 className='size-3.5' />
          </span>
        </button>
        {fav && <div className='absolute top-2 right-2'>{fav}</div>}
      </div>
      <figcaption className='flex items-center justify-between gap-3 p-3'>
        <span className='min-w-0'>
          <span className='block truncate text-sm'>{title}</span>
          {meta && <span className='block truncate text-xs text-muted-foreground'>{meta}</span>}
        </span>
        {action}
      </figcaption>
    </figure>
  );
}

const actionLink = (label) => (
  <a
    href='/home-draft'
    className='flex shrink-0 items-center gap-1 text-sm font-medium whitespace-nowrap underline decoration-primary underline-offset-4'
  >
    {label} <ArrowRight className='size-3.5' />
  </a>
);

export default function GalleryDraft({ brandFont, stars }) {
  const [user, setUser] = useState('in');
  const [tab, setTab] = useState('examples');
  const [filter, setFilter] = useState('all');
  const [favs, setFavs] = useState(new Set([banners[5].src, banners[3].src, banners[30]?.src]));
  const [open, setOpen] = useState(null);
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
        <Card key={e.id} src={e.src} title={e.title} onOpen={() => setOpen(e)} action={actionLink('Use this style')} />
      ))}
    </div>
  );

  const shown = banners.filter((b) => filter === 'all' || favs.has(b.src));
  const backgroundsGrid = (
    <>
      <a
        href='#procedural'
        className='mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground'
      >
        <Sparkles className='size-3.5 text-brand' /> Also {PROCEDURAL_STYLES.length} procedural styles, drawn from your
        profile <ArrowDown className='size-3.5' />
      </a>
      <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
        {shown.map((b) => (
          <Card
            key={b.src}
            src={b.src}
            title={b.alt}
            meta={b.credit && `Credit: ${b.credit}`}
            onOpen={() => setOpen({ src: b.src, title: b.alt })}
            action={actionLink('Use')}
            fav={
              <FavoriteButton signedIn={signedIn} on={signedIn && favs.has(b.src)} toggle={() => toggleFav(b.src)} />
            }
          />
        ))}
      </div>
      <div id='procedural' className='mt-12 scroll-mt-24'>
        <h3 className='flex items-center gap-2 font-semibold'>
          <Sparkles className='size-4 text-brand' /> Procedural styles
        </h3>
        <p className='mt-1 text-sm text-muted-foreground'>
          Drawn from your own Trailhead profile: your rank sets the colors, your badges and certifications shape the
          picture. No two are alike.
        </p>
        <div className='mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
          {PROCEDURAL_STYLES.map((p) => (
            <Card
              key={p.id}
              src={`/assets/procedural/${p.id}.webp`}
              title={p.name}
              onOpen={() => setOpen({ src: `/assets/procedural/${p.id}.webp`, title: p.name })}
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
          className={`flex items-center gap-1.5 rounded-md px-3 py-1 ${filter === id ? 'bg-muted font-medium' : 'text-muted-foreground'}`}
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
      panel={<DraftPanel rows={[['User', user, setUser, ['out', 'in']]]} />}
    >
      <main className='mx-auto w-full max-w-7xl px-4 pt-14'>
        <PageHeader
          brandFont={brandFont}
          eyebrow='Gallery'
          title='Find the look for your banner'
          intro='Example banners made with the generator, and every background you can use. Pick one to start your banner.'
        />

        <div className='mt-10 flex flex-wrap items-center justify-between gap-3 border-b'>
          <nav className='flex gap-6 text-sm'>
            {[
              ['examples', `Example banners (${EXAMPLES.length})`],
              ['backgrounds', `Backgrounds (${banners.length + PROCEDURAL_STYLES.length})`],
            ].map(([id, label]) => (
              <button
                key={id}
                type='button'
                onClick={() => pickTab(id)}
                className={`-mb-px border-b-2 py-2.5 ${tab === id ? 'border-brand font-medium' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
              >
                {label}
              </button>
            ))}
          </nav>
          {tab === 'backgrounds' && <div className='pb-2'>{favFilter}</div>}
        </div>
        <div className='mt-6'>{tab === 'examples' ? bannersGrid : backgroundsGrid}</div>
      </main>

      <Dialog open={!!open} onOpenChange={(v) => !v && setOpen(null)}>
        <DialogContent className='max-w-[min(1600px,95vw)] p-2 sm:max-w-[min(1600px,95vw)]'>
          <DialogTitle className='sr-only'>{open?.title}</DialogTitle>
          {open && (
            <>
              <Image src={open.src} alt={open.title} width={1584} height={396} className='w-full rounded-md' />
              <div className='flex items-center justify-between gap-3 px-2 pb-1 text-sm'>
                <span>{open.title}</span>
                {actionLink('Use')}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </Shell>
  );
}
