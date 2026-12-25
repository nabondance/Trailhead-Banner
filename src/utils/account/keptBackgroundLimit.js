export const BASE_LIMIT = 2;
export const STARRED_LIMIT = 5;

/** How many background images an account can keep: more for those who starred the repository on GitHub. */
export const keptBackgroundLimit = (hasStarred) => (hasStarred ? STARRED_LIMIT : BASE_LIMIT);

/** The `?v=` of a kept image's address: the page writes it, the image route compares it. */
export const imageVersion = (updatedAt) => Date.parse(updatedAt);
