import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { connection } from 'next/server';
import { authCookieOptions, isAuthConfigured, supabaseAnonKey, supabaseUrl } from './env';

/**
 * Session-aware Supabase client for Server Components and Route Handlers (App Router).
 * Uses the anon key: every query runs as the signed-in user, under RLS.
 * Null when the Supabase env vars are missing.
 */
export async function createSupabaseServerClient() {
  if (!isAuthConfigured) return null;
  // supabase-js compares the session with the clock, which Next only allows while answering a request
  await connection();
  const cookieStore = await cookies();
  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookieOptions: authCookieOptions,
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server Components cannot set cookies: the proxy refreshes the session before they render
        }
      },
    },
  });
}

/**
 * The signed-in user, checked against Supabase Auth (never trust the cookie alone).
 * @returns {Promise<{supabase: import('@supabase/supabase-js').SupabaseClient | null, user: import('@supabase/supabase-js').User | null}>}
 */
export async function getUser() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { supabase: null, user: null };
  const { data } = await supabase.auth.getUser();
  return { supabase, user: data?.user ?? null };
}
