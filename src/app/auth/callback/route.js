import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '../../../utils/auth/serverClient';
import { loginErrorUrl, safeNextPath } from '../../../utils/auth/safeNextPath';

// Supabase Auth sends the user back here with a one-time code after the provider's consent screen
export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = safeNextPath(searchParams.get('next'));

  const supabase = await createSupabaseServerClient();
  if (code && supabase) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, origin));
    console.error('[Auth] Code exchange failed:', error.message);
  }

  // No code: the user cancelled at the provider, or the provider returned an error
  return NextResponse.redirect(loginErrorUrl(origin, next));
}
