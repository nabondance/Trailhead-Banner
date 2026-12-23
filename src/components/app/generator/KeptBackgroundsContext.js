'use client';

import { createContext } from 'react';

/** The account's own background images (see getKeptBackgrounds), null when signed out and on the company page. */
export const KeptBackgroundsContext = createContext(null);

export function KeptBackgroundsProvider({ kept, children }) {
  return <KeptBackgroundsContext value={kept ?? null}>{children}</KeptBackgroundsContext>;
}
