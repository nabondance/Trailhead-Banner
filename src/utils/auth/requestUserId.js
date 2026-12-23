import { createClient } from '@supabase/supabase-js';
import { parseCookieHeader } from '@supabase/ssr';
import { isAuthConfigured, supabaseAnonKey, supabaseUrl } from './env';
import { readSessionCookie } from './sessionCookie';

let verifier = null;
function getVerifier() {
  verifier ??= createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return verifier;
}

/**
 * Id of the signed-in user behind an API request, or null. Reads the session
 * cookie and verifies its access token WITHOUT refreshing it: meant for work
 * done after the response is sent (waitUntil). A refresh there would use up the
 * single-use refresh token with no way to send the new cookies, signing the
 * user out. An expired access token simply gives null.
 */
export async function getRequestUserIdWithoutRefresh(req) {
  if (!isAuthConfigured || !req.headers.cookie) return null;
  try {
    const accessToken = (await readSessionCookie(parseCookieHeader(req.headers.cookie)))?.access_token;
    if (!accessToken) return null;
    const { data, error } = await getVerifier().auth.getClaims(accessToken);
    return error ? null : (data?.claims?.sub ?? null);
  } catch {
    return null;
  }
}
