'use client';

import { createContext } from 'react';

/** The signed-in visitor's favorite backgrounds (`src` values), shown first in the library. */
export const FavoritesContext = createContext([]);

export function FavoritesProvider({ favorites, children }) {
  return <FavoritesContext value={favorites ?? []}>{children}</FavoritesContext>;
}
