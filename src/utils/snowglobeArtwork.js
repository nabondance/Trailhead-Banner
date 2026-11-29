// Repo-stored artwork the snow globe serves through /api/snowglobe/local-image.
// Shared by that route and the data API, which builds the URLs: both must
// accept the same names, or a rank emblem would silently go missing.
export const RANK_NAME_PATTERN = /^[a-z0-9-]+\.png$/;
export const AGENTBLAZER_NAMES = new Set(['Champion.png', 'Innovator.png', 'Legend.png']);
