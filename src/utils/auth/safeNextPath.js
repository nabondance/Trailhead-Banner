const BASE = 'http://localhost';

/**
 * Where to send the user after login: a same-site path only, so the `next`
 * parameter cannot turn the auth routes into an open redirect.
 */
export function safeNextPath(value) {
  if (typeof value !== 'string' || !value.startsWith('/')) return '/';
  // Check what the URL parser makes of it: it strips tabs and newlines, reads
  // backslashes as slashes and collapses dot segments, so `/\t/x` or `/.//x` become `//x`
  let url;
  try {
    url = new URL(value, BASE);
  } catch {
    return '/';
  }
  const path = `${url.pathname}${url.search}${url.hash}`;
  if (url.origin !== BASE || path.startsWith('//')) return '/';
  return path;
}
