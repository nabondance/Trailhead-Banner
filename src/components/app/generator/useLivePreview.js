import { useEffect, useState } from 'react';
import { missingBackground } from '@/utils/backgroundUtils';
import { bannerSizedImage, loadImage, squeezeImage } from '@/utils/cropUtils';
import { withKeptImage } from './keptBackgroundImage';

const PAUSE_MS = 400;
const FAILED = "The preview couldn't be drawn. Change an option to try again.";
const NONE = { src: null, coveredOn: [], pending: false, problem: '' };

export const sameOptions = (a, b) =>
  Object.keys(a).every(
    (key) =>
      Object.is(a[key], b[key]) || (typeof a[key] === 'object' && JSON.stringify(a[key]) === JSON.stringify(b[key]))
  );

/** What to say when there is no image to draw: nothing uploaded, or an address still being typed or no longer valid. */
async function backgroundProblem(options) {
  if (missingBackground(options)) return 'Add a background image to see the preview.';
  if (options.backgroundKind !== 'customUrl') return '';
  return loadImage(options.customBackgroundImageUrl).then(
    () => '',
    () => "The background image can't be loaded."
  );
}

/**
 * Draws the banner at half size as its options change, when `enabled` (signed-in users only: see
 * /api/banner/preview). `drawn` holds the options of the last generated banner, null when there is none. `outdated`:
 * the options are no longer those of the generated banner, so it can't be downloaded as is.
 * @returns {{ outdated: boolean, src: string|null, coveredOn: string[], pending: boolean, problem: string }}
 */
export default function useLivePreview({ enabled, username, drawn, options, toRequest, size }) {
  const [preview, setPreview] = useState(NONE);
  const outdated = !drawn || !sameOptions(options, drawn);

  useEffect(() => {
    if (!enabled || !outdated) return;
    const controller = new AbortController();
    const { signal } = controller;
    const update = (patch) => !signal.aborted && setPreview((previous) => ({ ...previous, ...patch }));

    const draw = async () => {
      const missing = await backgroundProblem(options);
      if (missing || signal.aborted) return update({ pending: false, problem: missing });
      update({ pending: true, problem: '' });
      const half = { width: size.width / 2, height: size.height / 2 };
      const fresh = options.backgroundKind === 'upload' && options.backgroundImageUrl;
      // A fresh upload is cropped straight to the preview's size; `skipped` makes optionsForApi send it as it is
      const sized = fresh
        ? {
            ...options,
            backgroundImageUrl: await bannerSizedImage(options.backgroundImageUrl, options.crop, half),
            crop: { ...options.crop, skipped: true },
          }
        : options;
      const request = await withKeptImage(await toRequest(username, sized));
      if (!fresh && request.backgroundKind === 'upload') {
        request.backgroundImageUrl = await squeezeImage(request.backgroundImageUrl, half);
      }
      const response = await fetch('/api/banner/preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
        signal,
      });
      const { imageUrl, certificationsCoveredOn, message, error } = await response.json();
      if (!imageUrl) return update({ pending: false, problem: message ?? error });
      // Decoded first, so the banner never blinks between two previews
      await loadImage(imageUrl);
      update({ src: imageUrl, coveredOn: certificationsCoveredOn, pending: false });
    };
    const timer = setTimeout(
      () =>
        draw().catch((error) => {
          if (signal.aborted) return;
          console.error('Live preview failed:', error);
          update({ pending: false, problem: FAILED });
        }),
      PAUSE_MS
    );
    // An answer that comes after a newer change is dropped
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [enabled, outdated, username, options, toRequest, size]);

  // Back to the generated banner: the next change starts from it, not from an older preview
  const live = enabled && outdated;
  if (!live && preview !== NONE) setPreview(NONE);
  return { outdated, ...(live ? preview : NONE) };
}
