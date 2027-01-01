import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getUser } from './serverClient';
import { hasAuthCookie } from './session';

export { displayUser } from './displayUser';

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
