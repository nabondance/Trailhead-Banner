'use client';

import { useContext, useState } from 'react';
import { ChevronDown, SlidersHorizontal } from 'lucide-react';
import { PROCEDURAL_STYLES } from '@/banner/procedural/styles';
import FadingBlurImage from '@/components/app/FadingBlurImage';
import { Button } from '@/components/ui/button';
import banners from '@/data/banners.json';
import previews from '@/data/galleryPreviews.json';
import { FavoritesContext } from './FavoritesContext';

const LIBRARY_TILES = 4;
const PICKS = ['NYC_dreamforce_1.png', 'sf_japan.png', 'tropical-beach.png', 'salesforce_canyon_1.png'].map(
  (file) => `/assets/background-library/${file}`
);
const PICKED_STYLE = 'bauhaus';

const isUsed = (options, choice) => Object.entries(choice).every(([key, value]) => options[key] === value);

const libraryTile = (src) => ({
  src,
  label: banners.find((banner) => banner.src === src)?.alt,
  choice: { backgroundKind: 'library', backgroundLibraryUrl: src },
});
const proceduralTile = (style) => ({
  src: `/assets/procedural/${style}.webp`,
  label: `${PROCEDURAL_STYLES.find(({ id }) => id === style)?.name}, drawn from your Trailhead data`,
  choice: { backgroundKind: 'procedural', proceduralStyle: style },
});

function tilesFor(options, favorites) {
  const { backgroundKind: kind, backgroundLibraryUrl, proceduralStyle } = options;
  const library = new Set([...(kind === 'library' ? [backgroundLibraryUrl] : []), ...favorites, ...PICKS]);
  // The usual order as long as the current one is in it
  const sources =
    favorites.length === 0 && PICKS.includes(backgroundLibraryUrl) ? PICKS : [...library].slice(0, LIBRARY_TILES);
  return [...sources.map(libraryTile), proceduralTile(kind === 'procedural' ? proceduralStyle : PICKED_STYLE)];
}

/** Under the form: a few backgrounds to pick from, then "Customize" for every option. Folded to that button once open. */
export default function QuickBackgrounds({ options, set, open, onOpenChange, className = '' }) {
  const favorites = useContext(FavoritesContext);
  const [tiles, setTiles] = useState(() => favorites && tilesFor(options, favorites));
  const inTiles = tiles?.some(({ choice }) => isUsed(options, choice));
  const chosenInOptions = !inTiles && ['library', 'procedural'].includes(options.backgroundKind);
  // The tiles don't move when one of them is chosen
  if (favorites && (!tiles || chosenInOptions)) setTiles(tilesFor(options, favorites));

  return (
    <div
      role='group'
      aria-label='Customize your banner'
      className={`mx-auto mt-3 grid grid-cols-3 gap-2 sm:grid-cols-[repeat(5,minmax(0,1fr))_auto] ${className}`}
    >
      {/* Not the usual ones meanwhile: they would change under the visitor's eyes */}
      {!open &&
        !tiles &&
        Array.from({ length: LIBRARY_TILES + 1 }, (_, i) => <div key={i} className='h-11 rounded-lg bg-muted' />)}
      {!open &&
        tiles?.map(({ src, label, choice }) => {
          const used = isUsed(options, choice);
          return (
            <button
              key={src}
              type='button'
              aria-pressed={used}
              onClick={() => set(choice)}
              className={`relative h-11 overflow-hidden rounded-lg bg-muted outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${
                used ? 'ring-2 ring-primary ring-offset-2 ring-offset-background' : 'hover:opacity-80'
              }`}
            >
              <FadingBlurImage
                src={src}
                alt={label}
                width={240}
                height={60}
                preview={previews[src]}
                className='size-full object-cover'
              />
            </button>
          );
        })}
      <Button
        variant='outline'
        aria-expanded={open}
        onClick={() => onOpenChange(!open)}
        className={`h-11 bg-card ${open ? 'col-span-full' : 'px-3'}`}
      >
        <SlidersHorizontal /> Customize{open && ' your banner'}
        {open && <ChevronDown className='rotate-180' />}
      </Button>
    </div>
  );
}
