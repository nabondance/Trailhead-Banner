'use client';

import { createContext } from 'react';
import { useSettled } from '@/utils/useSettled';

/** The signed-in visitor's favorite backgrounds (`src` values), shown first in the library. Null until they are known. */
export const FavoritesContext = createContext([]);

export function FavoritesProvider({ favorites, children }) {
  return <FavoritesContext value={favorites ?? []}>{children}</FavoritesContext>;
}

/** Same with a promise, for a page that is there before the account's data. Without one, they stay unknown. */
export function LateFavoritesProvider({ favorites, children }) {
  const settled = useSettled(favorites);
  return <FavoritesContext value={settled === undefined ? null : (settled ?? [])}>{children}</FavoritesContext>;
}
