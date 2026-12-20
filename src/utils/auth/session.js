import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';
import { isAuthConfigured, supabaseAnonKey, supabaseUrl } from './env';

// sb-<project-ref>-auth-token, split into .0, .1... when the session is large
const AUTH_COOKIE = /^sb-.+-auth-token(\.\d+)?$/;

export function hasAuthCookie(cookies) {
  return cookies.some(({ name }) => AUTH_COOKIE.test(name));
}

/**
 * Refresh the Supabase session (if expired) before the page renders, and
 * pass the new cookies both to the page (request) and to the browser (response).
 */
export async function updateSession(request) {
  let response = NextResponse.next({ request });
  if (!isAuthConfigured) return response;

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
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

  // Triggers the refresh. With the project's legacy (symmetric) JWT secret this
  // is a call to Supabase Auth; with asymmetric signing keys it is checked locally
  await supabase.auth.getClaims();
  return response;
}
