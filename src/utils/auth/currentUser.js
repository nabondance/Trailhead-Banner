import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getUser } from './serverClient';
import { hasAuthCookie } from './session';

/** For the account pages: the signed-in user, or a trip to the sign-in page and back to `path`. */
export async function requireUser(path) {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(path)}`);
  return user;
}

/**
 * The signed-in user for a page render, checked once per request even when the layout and the page
 * both ask. Visitors without an auth cookie get null without a call to Supabase Auth.
 */
export const getCurrentUser = cache(async () => {
  if (!hasAuthCookie((await cookies()).getAll())) return null;
  return (await getUser()).user;
});

// user_metadata can be edited by its user: only the providers' own photos are shown
const AVATAR_URL = /^https:\/\/(lh3\.googleusercontent\.com\/a-?|avatars\.githubusercontent\.com\/u)\/[^\s]+$/;

/** Name, email, photo and initials to show, from the provider's profile data. */
export function displayUser(user) {
  if (!user) return null;
  const meta = user.user_metadata ?? {};
  const isText = (value) => typeof value === 'string' && value.trim() !== '';
  const name = [meta.full_name, meta.name, meta.user_name, user.email].find(isText) ?? 'Your account';
  const words = name.split(/[\s@._-]+/).filter(Boolean);
  const initials = (words.length > 1 ? words[0][0] + words[1][0] : (words[0] ?? '?').slice(0, 2)).toUpperCase();
  const photo = [meta.avatar_url, meta.picture].find((url) => isText(url) && AVATAR_URL.test(url)) ?? null;
  return { name, email: user.email ?? null, initials, photo };
}
