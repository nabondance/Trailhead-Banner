import { createBrowserClient } from '@supabase/ssr';
import { isAuthConfigured, supabaseAnonKey, supabaseUrl } from './env';

/**
 * Session-aware Supabase client for Client Components (one instance per tab).
 * Separate from `supabaseBrowser`, which stays anonymous for announcements and
 * generation counts so their RLS policies keep applying to signed-in users too.
 */
export function getSupabaseAuthBrowserClient() {
  if (!isAuthConfigured) return null;
  return createBrowserClient(supabaseUrl, supabaseAnonKey);
}
