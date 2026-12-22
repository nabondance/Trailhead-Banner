import banners from '../../data/banners.json';

const LIBRARY = new Set(banners.map(({ src }) => src));

export const isLibraryBackground = (src) => LIBRARY.has(src);

/** Users can write any JSON in `preferences`, and backgrounds can leave the library: keep only what exists. */
export function readFavorites(preferences) {
  const saved = Array.isArray(preferences?.favorites) ? preferences.favorites : [];
  return [...new Set(saved)].filter(isLibraryBackground);
}
