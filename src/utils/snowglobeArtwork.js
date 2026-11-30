// Repo-stored artwork the snow globe serves through /api/snowglobe/local-image.
// Shared by that route and the data API, which builds the URLs: both must
// accept the same names, or a rank emblem would silently go missing.
export const RANK_NAME_PATTERN = /^[a-z0-9-]+\.png$/;
export const AGENTBLAZER_NAMES = new Set(['Champion.png', 'Innovator.png', 'Legend.png']);

// Raster formats /api/snowglobe/image-proxy serves (never SVG, which can carry
// scripts). The data API leaves out artwork in any other format, or the proxy
// would 404 and the item silently go missing from a saved globe.
export const ARTWORK_CONTENT_TYPES = {
  png: 'image/png',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  avif: 'image/avif',
};
