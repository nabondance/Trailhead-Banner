import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';
import { checkRateLimit } from '../rateLimit';
import { authCookieOptions, isAuthConfigured, supabaseAnonKey, supabaseUrl } from './env';
import { readSessionCookie } from './sessionCookie';

// sb-<project-ref>-auth-token, split into .0, .1... when the session is large
const AUTH_COOKIE = /^sb-.+-auth-token(\.\d+)?$/;
// supabase-js refreshes a session this long before it expires
const REFRESH_MARGIN_MS = 90_000;

export function hasAuthCookie(cookies) {
  return cookies.some(({ name }) => AUTH_COOKIE.test(name));
}

export const removeAuthCookies = (store) =>
  store.getAll().forEach(({ name }) => AUTH_COOKIE.test(name) && store.delete(name));

/** Whether reading the session of these cookies calls the refresh endpoint: check the `auth` rate limit before. */
export async function needsRefresh(cookies) {
  if (!hasAuthCookie(cookies)) return false;
  const session = await readSessionCookie(cookies);
  return !(session?.expires_at * 1000 - Date.now() > REFRESH_MARGIN_MS);
}

/** False when this request would refresh the session and its IP already did too often (see `auth` in rateLimit.js). */
export async function mayReadSession({ cookies, headers }) {
  if (!(await needsRefresh(cookies.getAll()))) return true;
  return (await checkRateLimit({ headers: Object.fromEntries(headers) }, 'auth')).allowed;
}

/**
 * Refresh the Supabase session when it is about to expire or already did, before the page renders, and
 * pass the new cookies both to the page (request) and to the browser (response).
 * Otherwise nothing is asked of Supabase Auth: the page checks the user itself.
 */
export async function updateSession(request) {
  let response = NextResponse.next({ request });
  if (!isAuthConfigured) return response;
  if (!(await needsRefresh(request.cookies.getAll()))) return response;
  if (!(await mayReadSession(request))) {
    // Signed out for this request only: the browser keeps its cookies. The page would refresh the session itself
    removeAuthCookies(request.cookies);
    return NextResponse.next({ request });
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookieOptions: authCookieOptions,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  // Triggers the refresh
  await supabase.auth.getClaims();
  return response;
}
