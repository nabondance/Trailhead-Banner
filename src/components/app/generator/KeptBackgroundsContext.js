'use client';

import { createContext, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';

/**
 * The account's own background images (see getKeptBackgrounds), null when signed out and on the company page.
 * `setImages` takes a function of the current ones, after a change saved on the server.
 */
export const KeptBackgroundsContext = createContext(null);

export function KeptBackgroundsProvider({ kept, children }) {
  const router = useRouter();
  const [given, setGiven] = useState(kept);
  const [images, setImages] = useState(kept?.images);
  // The page was rendered again: its list is newer
  if (given !== kept) {
    setGiven(kept);
    setImages(kept?.images);
  }
  const value = useMemo(
    () =>
      kept
        ? {
            ...kept,
            images,
            setImages: (update) => {
              setImages(update);
              // The other pages loaded in this tab still hold the previous list
              router.refresh();
            },
          }
        : null,
    [kept, images, router]
  );
  return <KeptBackgroundsContext value={value}>{children}</KeptBackgroundsContext>;
}
