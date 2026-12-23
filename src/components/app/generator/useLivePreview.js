import { useEffect, useState } from 'react';
import { loadImage, squeezeImage } from '@/utils/cropUtils';

const PAUSE_MS = 400;
const NONE = { src: null, pending: false, failed: false };

const same = (a, b) =>
  Object.keys(a).every((key) => Object.is(a[key], b[key]) || JSON.stringify(a[key]) === JSON.stringify(b[key]));

/** False while there is no image to draw yet: nothing uploaded, or an address still being typed. */
async function hasBackground({ backgroundKind, backgroundImageUrl, customBackgroundImageUrl }) {
  if (backgroundKind === 'upload') return Boolean(backgroundImageUrl);
  if (backgroundKind !== 'customUrl') return true;
  return loadImage(customBackgroundImageUrl).then(
    () => true,
    () => false
  );
}

/**
 * Redraws the generated banner at half size as its options change. `drawn` is the last generation
 * ({ request, options }), null when there is none or while one runs. `outdated`: the options are no longer those of
 * the generated banner, so it can't be downloaded as is.
 * @returns {{ outdated: boolean, src: string|null, pending: boolean, failed: boolean }}
 */
export default function useLivePreview({ drawn, options, toRequest, size }) {
  const [preview, setPreview] = useState(NONE);
  const username = drawn?.request.username;
  const outdated = Boolean(drawn) && !same(options, drawn.options);

  useEffect(() => {
    if (!outdated) return;
    const controller = new AbortController();
    const { signal } = controller;
    const update = (patch) => !signal.aborted && setPreview((previous) => ({ ...previous, ...patch }));

    const draw = async () => {
      if (!(await hasBackground(options)) || signal.aborted) return update({ pending: false });
      update({ pending: true, failed: false });
      const request = await toRequest(username, options);
      if (request.backgroundKind === 'upload') {
        const half = { width: size.width / 2, height: size.height / 2 };
        request.backgroundImageUrl = await squeezeImage(request.backgroundImageUrl, half);
      }
      const response = await fetch('/api/banner/preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
        signal,
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const { imageUrl } = await response.json();
      // Decoded first, so the banner never blinks between two previews
      await loadImage(imageUrl);
      update({ src: imageUrl, pending: false });
    };
    const timer = setTimeout(
      () =>
        draw().catch((error) => {
          if (signal.aborted) return;
          console.error('Live preview failed:', error);
          update({ pending: false, failed: true });
        }),
      PAUSE_MS
    );
    // An answer that comes after a newer change is dropped
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [outdated, username, options, toRequest, size]);

  // Back to the generated banner: the next change starts from it, not from an older preview
  if (!outdated && preview !== NONE) setPreview(NONE);
  return { outdated, ...(outdated ? preview : NONE) };
}
