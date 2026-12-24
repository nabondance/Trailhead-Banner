'use client';

import { createContext } from 'react';

/** A promise of the address of the signed-in user's provider photo, null without one. */
export const LinkedInPhotoContext = createContext(null);

export function LinkedInPhotoProvider({ photo, children }) {
  return <LinkedInPhotoContext value={photo}>{children}</LinkedInPhotoContext>;
}
