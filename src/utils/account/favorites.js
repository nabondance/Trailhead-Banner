import banners from '../../data/banners.json';

const LIBRARY = new Set(banners.map(({ src }) => src));

export const isLibraryBackground = (src) => LIBRARY.has(src);

/** Users can write any text in their `favorites`, and backgrounds can leave the library: keep only what exists. */
export const knownFavorites = (saved) => [...new Set(saved)].filter(isLibraryBackground);
