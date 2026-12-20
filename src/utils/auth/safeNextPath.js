/**
 * Where to send the user after login: a same-site path only, so the `next`
 * parameter cannot turn the auth routes into an open redirect.
 */
export function safeNextPath(value) {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) {
    return '/';
  }
  return value;
}
