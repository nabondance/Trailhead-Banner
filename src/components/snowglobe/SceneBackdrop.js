'use client';

import { useThree } from '@react-three/fiber';
import { useEffect } from 'react';
import { loadFont, makeBackdropTexture } from './textures';

/* Bakes the seeded branded backdrop into scene.background once its fonts
   (Dela Gothic One for the title/year, Anta for the watermark pill) load */
function SceneBackdrop({ username, rankTitle, year, sky, onLoaded }) {
  const { scene } = useThree();
  useEffect(() => {
    let cancelled = false;
    let tex = null;
    Promise.all([
      loadFont('Dela Gothic One', '/assets/fonts/DelaGothicOne-Regular.ttf'),
      loadFont('Anta', '/assets/fonts/Anta-Regular.ttf'),
    ]).then(() => {
      if (cancelled) return;
      tex = makeBackdropTexture(username, rankTitle, year, sky);
      scene.background = tex;
      onLoaded?.();
    });
    return () => {
      cancelled = true;
      scene.background = null;
      tex?.dispose();
    };
    // onLoaded only reports back: a new callback must not redraw the backdrop
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, username, rankTitle, year, sky]);
  return null;
}

export { SceneBackdrop };
