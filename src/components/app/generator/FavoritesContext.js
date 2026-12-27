'use client';

import { createContext } from 'react';
import { useSettled } from '@/utils/useSettled';

/** The signed-in visitor's favorite backgrounds (`src` values), shown first in the library. */
export const FavoritesContext = createContext([]);

export function FavoritesProvider({ favorites, children }) {
  return <FavoritesContext value={favorites ?? []}>{children}</FavoritesContext>;
}

/** Same with a promise, for a page that is there before the account's data. */
export function LateFavoritesProvider({ favorites, children }) {
  return <FavoritesProvider favorites={useSettled(favorites)}>{children}</FavoritesProvider>;
}
