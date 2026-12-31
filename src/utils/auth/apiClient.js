import { createServerClient, parseCookieHeader, serializeCookieHeader } from '@supabase/ssr';
import { isAuthRetryableFetchError } from '@supabase/supabase-js';
import { checkRateLimit, enforceRateLimit } from '../rateLimit';
import { authCookieOptions, isAuthConfigured, supabaseAnonKey, supabaseUrl } from './env';
import { hasAuthCookie, needsRefresh } from './session';

/**
 * Session-aware Supabase client for Pages Router API routes. A token refresh
 * writes the new session cookies onto `res`. Create one per request.
 * Null when the Supabase env vars are missing.
 */
export function createSupabaseApiClient(req, res) {
  if (!isAuthConfigured) return null;
  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookieOptions: authCookieOptions,
    cookies: {
      getAll: () => parseCookieHeader(req.headers.cookie ?? ''),
      setAll(cookiesToSet, headers) {
        // Too late to send them. Supabase still accepts the refresh token that the browser keeps
        if (res.headersSent) return;
        const previous = res.getHeader('Set-Cookie') ?? [];
        res.setHeader('Set-Cookie', [
          ...(Array.isArray(previous) ? previous : [String(previous)]),
          ...cookiesToSet.map(({ name, value, options }) => serializeCookieHeader(name, value, options)),
        ]);
        Object.entries(headers).forEach(([key, value]) => res.setHeader(key, value));
      },
    },
  });
}

// An outage or a rate limit at Supabase Auth says nothing about the session
const isUnanswered = (error) => isAuthRetryableFetchError(error) || error?.status === 429 || error?.status >= 500;

/**
 * The signed-in user of an API request that goes on without one, null when signed out. Throws when it can't be told.
 * Like requireApiUser, call it before writing the response.
 */
export async function findApiUser(req, res) {
  const cookies = parseCookieHeader(req.headers.cookie ?? '');
  if (!hasAuthCookie(cookies)) return null;
  if ((await needsRefresh(cookies)) && !(await checkRateLimit(req, 'auth')).allowed) {
    throw new Error('Too many session refreshes');
  }
  const { data, error } = (await createSupabaseApiClient(req, res)?.auth.getUser()) ?? {};
  if (isUnanswered(error)) {
    // auth-js drops the session on a 429, which says nothing about it: the browser keeps its cookies
    if (!res.headersSent) res.removeHeader('Set-Cookie');
    throw new Error(error.message);
  }
  return data?.user ?? null;
}

/**
 * The signed-in user of an API request, checked against Supabase Auth. Without one, the response is already sent: 401,
 * 429 when this IP refreshed sessions too often, or 503 when Supabase Auth gave no usable answer.
 * Call it before writing the response, so a refreshed session can still be saved.
 */
export async function requireApiUser(req, res) {
  if (
    (await needsRefresh(parseCookieHeader(req.headers.cookie ?? ''))) &&
    !(await enforceRateLimit(req, res, 'auth'))
  ) {
    return { supabase: null, user: null };
  }
  const supabase = createSupabaseApiClient(req, res);
  const { data, error } = supabase ? await supabase.auth.getUser() : {};
  const user = data?.user ?? null;
  if (!user) {
    // Unless the refresh it refused already took the session cookies away
    const signedOut = [res.getHeader('Set-Cookie') ?? []].flat().some((cookie) => /;\s*Max-Age=0/i.test(cookie));
    if (!signedOut && isUnanswered(error)) {
      res.status(503).json({ error: 'Accounts are not available right now. Please try again.' });
    } else {
      res.status(401).json({ error: 'Your session has ended. Sign in again.' });
    }
  }
  return { supabase, user };
}

/**
 * The start of every account API route: allowed methods, JSON only for the ones with a body, the `account` rate limit,
 * no caching, then the signed-in user. Without a user, the response is already sent.
 */
export async function requireAccountRequest(req, res, methods = ['POST']) {
  if (!methods.includes(req.method)) {
    res.setHeader('Allow', methods.join(', '));
    res.status(405).json({ error: 'Method not allowed' });
    return { supabase: null, user: null };
  }
  // JSON only: a cross-origin JSON POST needs a CORS preflight, which a plain HTML form cannot send
  if (['POST', 'PUT'].includes(req.method) && !req.headers['content-type']?.startsWith('application/json')) {
    res.status(415).json({ error: 'Send JSON' });
    return { supabase: null, user: null };
  }
  if (!(await enforceRateLimit(req, res, 'account'))) return { supabase: null, user: null };

  res.setHeader('Cache-Control', 'private, no-store');
  return requireApiUser(req, res);
}
