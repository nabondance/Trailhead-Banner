import { createServerClient, parseCookieHeader, serializeCookieHeader } from '@supabase/ssr';
import { enforceRateLimit } from '../rateLimit';
import { authCookieOptions, isAuthConfigured, supabaseAnonKey, supabaseUrl } from './env';
import { needsRefresh } from './session';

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

/**
 * The signed-in user of an API request, checked against Supabase Auth. Without one, the response is already sent: 401,
 * or 429 when this IP refreshed sessions too often.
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
  const user = supabase && (await supabase.auth.getUser()).data?.user;
  if (!user) res.status(401).json({ error: 'Your session has ended. Sign in again.' });
  return { supabase, user: user ?? null };
}
