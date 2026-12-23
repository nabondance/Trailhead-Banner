import { createServerClient, parseCookieHeader, serializeCookieHeader } from '@supabase/ssr';
import { authCookieOptions, isAuthConfigured, supabaseAnonKey, supabaseUrl } from './env';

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
 * The signed-in user of an API request, checked against Supabase Auth.
 * Call it before writing the response, so a refreshed session can still be saved.
 */
export async function getApiUser(req, res) {
  const supabase = createSupabaseApiClient(req, res);
  if (!supabase) return { supabase: null, user: null };
  const { data } = await supabase.auth.getUser();
  return { supabase, user: data?.user ?? null };
}
