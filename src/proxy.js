import { NextResponse } from 'next/server';
import { hasAuthCookie, updateSession } from './utils/auth/session';
import { REWIND_YEAR } from './utils/rewindPeriod';
import { REWIND_LINK_USERNAME, readLinkUsername } from './utils/usernameValidation';

const ACCOUNT_PAGE = /^\/account(\/|$)/;
const REWIND_LINK = new RegExp(`^/rewind/${REWIND_YEAR}/([^/]+)$`);

function rewindLinkResponse({ url, nextUrl }) {
  const segment = nextUrl.pathname.match(REWIND_LINK)?.[1];
  if (!segment) return null;
  const typed = readLinkUsername(segment);
  const username = typed.toLowerCase();
  // An address without a page: the site's 404
  if (!REWIND_LINK_USERNAME.test(username)) return NextResponse.rewrite(new URL('/_not-found', url));
  return typed === username ? null : NextResponse.redirect(new URL(`/rewind/${REWIND_YEAR}/${username}`, url), 308);
}

/**
 * Redirects and 404s that need no lookup are answered here: the pages start with their prerendered part, so a page that
 * finds out later can only send them inside a 200.
 */
export async function proxy(request) {
  const rewindLink = rewindLinkResponse(request);
  if (rewindLink) return rewindLink;
  // Anonymous visitors (almost all traffic) carry no auth cookie: no Supabase call
  if (!hasAuthCookie(request.cookies.getAll())) {
    const { pathname } = request.nextUrl;
    if (!ACCOUNT_PAGE.test(pathname)) return NextResponse.next();
    return NextResponse.redirect(new URL(`/login?next=${encodeURIComponent(pathname)}`, request.url));
  }
  return updateSession(request);
}

export const config = {
  // Pages only. API routes (banner generation included) and static files never go
  // through the proxy; an API route that needs the user reads the session itself, and so does the sign-out
  matcher: [
    '/((?!api/|auth/signout|_next/static|_next/image|assets/|.*\\.(?:png|jpe?g|gif|webp|svg|ico|txt|xml|json|webmanifest|woff2?)$).*)',
  ],
};
