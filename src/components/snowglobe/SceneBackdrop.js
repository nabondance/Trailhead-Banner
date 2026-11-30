'use client';

import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useEffect } from 'react';
import { loadFont, makeBackdropTexture } from './textures';

/* Bakes the seeded branded backdrop into scene.background once its fonts
   (Dela Gothic One for the title/year, Anta for the watermark pill) load */
function SceneBackdrop({ username, rankTitle, year, sky, onLoaded }) {
  const { scene } = useThree();
  useEffect(() => {
    let cancelled = false;
    let tex = null;
    // the backdrop's night color until its texture lands: never transparent,
    // so an image taken early isn't saved on a black background
    scene.background = new THREE.Color('#141418');
    Promise.all([
      loadFont('Dela Gothic One', '/assets/fonts/DelaGothicOne-Latin.woff2'),
      loadFont('Anta', '/assets/fonts/Anta-Latin.woff2'),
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
