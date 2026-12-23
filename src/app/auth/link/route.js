import { NextResponse } from 'next/server';
import { linkResultUrl } from '../../../utils/auth/safeNextPath';
import { createSupabaseServerClient } from '../../../utils/auth/serverClient';

// POST: add GitHub as a sign-in method of the signed-in account. POST only: a link or a prefetch must not start it
export async function POST(request) {
  const { origin } = new URL(request.url);
  const failed = NextResponse.redirect(linkResultUrl(origin, 'failed'), { status: 303 });
  const supabase = await createSupabaseServerClient();
  if (!supabase) return failed;

  const callbackUrl = new URL('/auth/callback', origin);
  callbackUrl.searchParams.set('next', '/account/settings');
  callbackUrl.searchParams.set('link', 'github');
  // Same PKCE round trip as a sign-in. Needs "manual linking" turned on in the Supabase project
  const { data, error } = await supabase.auth.linkIdentity({
    provider: 'github',
    options: { redirectTo: callbackUrl.toString() },
  });
  if (error || !data?.url) {
    console.error('[Auth] GitHub link start failed:', error?.code ?? error?.message);
    return failed;
  }
  return NextResponse.redirect(data.url, { status: 303 });
}
