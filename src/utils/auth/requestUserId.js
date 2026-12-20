import { createClient } from '@supabase/supabase-js';
import { combineChunks, parseCookieHeader, stringFromBase64URL } from '@supabase/ssr';
import { isAuthConfigured, supabaseAnonKey, supabaseUrl } from './env';

// Same key as @supabase/supabase-js: sb-<project-ref>-auth-token (chunked as .0, .1... when large)
const STORAGE_KEY = isAuthConfigured ? `sb-${new URL(supabaseUrl).hostname.split('.')[0]}-auth-token` : null;
const BASE64_PREFIX = 'base64-';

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
  if (!STORAGE_KEY || !req.headers.cookie) return null;
  try {
    const cookies = new Map(parseCookieHeader(req.headers.cookie).map(({ name, value }) => [name, value]));
    const raw = await combineChunks(STORAGE_KEY, (name) => cookies.get(name));
    if (!raw) return null;
    const json = raw.startsWith(BASE64_PREFIX) ? stringFromBase64URL(raw.slice(BASE64_PREFIX.length)) : raw;
    const accessToken = JSON.parse(json)?.access_token;
    if (!accessToken) return null;
    const { data, error } = await getVerifier().auth.getClaims(accessToken);
    return error ? null : (data?.claims?.sub ?? null);
  } catch {
    return null;
  }
}
