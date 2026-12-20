import { NextResponse } from 'next/server';
import { hasAuthCookie, updateSession } from './utils/auth/session';

export async function proxy(request) {
  // Anonymous visitors (almost all traffic) carry no auth cookie: no Supabase call
  if (!hasAuthCookie(request.cookies.getAll())) return NextResponse.next();
  return updateSession(request);
}

export const config = {
  // Pages only. API routes (banner generation included) and static files never go
  // through the proxy; an API route that needs the user reads the session itself
  matcher: [
    '/((?!api/|_next/static|_next/image|assets/|.*\\.(?:png|jpe?g|gif|webp|svg|ico|txt|xml|json|webmanifest|woff2?)$).*)',
  ],
};
