import { NextResponse } from 'next/server';
import { PROVIDER_IDS } from '../../../utils/auth/providers';
import { linkResultUrl } from '../../../utils/auth/safeNextPath';
import { createSupabaseServerClient } from '../../../utils/auth/serverClient';

// POST (form field `provider`): add Google or GitHub as a sign-in method of the signed-in account. POST only: a link or a prefetch must not start it
export async function POST(request) {
  const { origin } = new URL(request.url);
  const provider = (await request.formData().catch(() => null))?.get('provider');
  if (!PROVIDER_IDS.has(provider)) {
    return NextResponse.json({ error: 'Unknown provider' }, { status: 400 });
  }

  const failed = NextResponse.redirect(linkResultUrl(origin, provider, 'failed'), { status: 303 });
  const supabase = await createSupabaseServerClient();
  if (!supabase) return failed;

  const callbackUrl = new URL('/auth/callback', origin);
  callbackUrl.searchParams.set('next', '/account/settings');
  callbackUrl.searchParams.set('link', provider);
  // Same PKCE round trip as a sign-in. Needs "manual linking" turned on in the Supabase project
  const { data, error } = await supabase.auth.linkIdentity({
    provider,
    options: { redirectTo: callbackUrl.toString() },
  });
  if (error || !data?.url) {
    console.error('[Auth] Link start failed:', provider, error?.code ?? error?.message);
    return failed;
  }
  return NextResponse.redirect(data.url, { status: 303 });
}
