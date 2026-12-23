import { combineChunks, stringFromBase64URL } from '@supabase/ssr';
import { isAuthConfigured, supabaseUrl } from './env';

// Same key as @supabase/supabase-js: sb-<project-ref>-auth-token (chunked as .0, .1... when large)
const STORAGE_KEY = isAuthConfigured ? `sb-${new URL(supabaseUrl).hostname.split('.')[0]}-auth-token` : null;
const BASE64_PREFIX = 'base64-';

/** The session as the browser sent it, NOT verified. Null when there is none or it is unreadable. */
export async function readSessionCookie(cookies) {
  if (!STORAGE_KEY) return null;
  try {
    const values = new Map(cookies.map(({ name, value }) => [name, value]));
    const raw = await combineChunks(STORAGE_KEY, (name) => values.get(name));
    if (!raw) return null;
    return JSON.parse(raw.startsWith(BASE64_PREFIX) ? stringFromBase64URL(raw.slice(BASE64_PREFIX.length)) : raw);
  } catch {
    return null;
  }
}
