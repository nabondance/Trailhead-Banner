'use client';

import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import BackgroundCard, {
  FavoriteButton,
  FavoritesError,
  UseButton,
  generatorLink,
} from '@/components/app/BackgroundCard';
import BannerViewer from '@/components/app/BannerViewer';
import useFavorites from '@/components/app/useFavorites';

const SIZES = '(max-width: 1023px) calc(50vw - 24px), 320px';

/** A card whose heart is removed stays until the next visit, so a slip can be undone. */
export default function FavoriteBackgrounds({ backgrounds }) {
  const { favorites, setFavorite, error } = useFavorites(backgrounds.map(({ src }) => src));
  const [viewed, setViewed] = useState(null);
  const [viewerOpen, setViewerOpen] = useState(false);
  const viewedImage = useRef(null);
  const browse = (
    <Button variant='outline' nativeButton={false} render={<a href='/gallery#backgrounds' />} className='max-sm:h-11'>
      Browse the backgrounds
    </Button>
  );

  if (!backgrounds.length) {
    return (
      <div className='flex flex-col items-center gap-4 rounded-xl border border-dashed px-4 py-16 text-center text-sm text-muted-foreground'>
        Tap the heart on a background to keep it here.
        {browse}
      </div>
    );
  }
  return (
    <>
      <div className='grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3'>
        {backgrounds.map(({ src, alt, credit }) => (
          <BackgroundCard
            key={src}
            compact
            src={src}
            alt={alt}
            name={alt}
            credit={credit}
            use={generatorLink.background(src)}
            sizes={SIZES}
            heart={<FavoriteButton name={alt} on={favorites.includes(src)} onChange={(on) => setFavorite(src, on)} />}
            onOpen={(item, image) => {
              viewedImage.current = image;
              setViewed(item);
              setViewerOpen(true);
            }}
          />
        ))}
      </div>
      {browse}
      <FavoritesError>{error}</FavoritesError>
      <BannerViewer
        open={viewerOpen}
        onOpenChange={setViewerOpen}
        src={viewed?.src}
        title={viewed?.name}
        returnFocus={viewedImage}
      >
        {viewed?.credit && <span className='text-muted-foreground'>Credit: {viewed.credit}</span>}
        {viewed && <UseButton href={viewed.use} name={viewed.name} />}
      </BannerViewer>
    </>
  );
}
