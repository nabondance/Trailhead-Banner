import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '../../../utils/auth/serverClient';
import { safeNextPath } from '../../../utils/auth/safeNextPath';

const PROVIDERS = new Set(['google', 'github']);

// GET /auth/login?provider=google|github&next=/path
export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);
  const provider = searchParams.get('provider');
  if (!PROVIDERS.has(provider)) {
    return NextResponse.json({ error: 'Unknown provider' }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Login is not available' }, { status: 503 });
  }

  const callbackUrl = new URL('/auth/callback', origin);
  callbackUrl.searchParams.set('next', safeNextPath(searchParams.get('next')));

  // PKCE: the code verifier is stored in a cookie here and read back by /auth/callback
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo: callbackUrl.toString() },
  });
  if (error || !data?.url) {
    console.error('[Auth] OAuth start failed:', error?.message);
    return NextResponse.redirect(new URL('/?auth_error=1', origin));
  }
  return NextResponse.redirect(data.url);
}
