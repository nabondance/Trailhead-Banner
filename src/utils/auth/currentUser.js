import { cache } from 'react';
import { cookies } from 'next/headers';
import { getUser } from './serverClient';
import { hasAuthCookie } from './session';

/**
 * The signed-in user for a page render, checked once per request even when the layout and the page
 * both ask. Visitors without an auth cookie get null without a call to Supabase Auth.
 */
export const getCurrentUser = cache(async () => {
  if (!hasAuthCookie((await cookies()).getAll())) return null;
  return (await getUser()).user;
});

/** Name, email and initials for the header, from the provider's profile data. */
export function displayUser(user) {
  if (!user) return null;
  const meta = user.user_metadata ?? {};
  const name = meta.full_name || meta.name || meta.user_name || user.email || 'Your account';
  const words = name.split(/[\s@._-]+/).filter(Boolean);
  const initials = (words.length > 1 ? words[0][0] + words[1][0] : (words[0] ?? '?').slice(0, 2)).toUpperCase();
  return { name, email: user.email ?? null, initials };
}
