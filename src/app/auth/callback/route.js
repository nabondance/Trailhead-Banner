import { after, NextResponse } from 'next/server';
import { checkStar } from '../../../utils/account/githubStar';
import { createSupabaseServerClient } from '../../../utils/auth/serverClient';
import { linkResultUrl, loginErrorUrl, safeNextPath } from '../../../utils/auth/safeNextPath';
import { checkRateLimit } from '../../../utils/rateLimit';

const STAR_WAIT_MS = 2500;

/** Checks the GitHub star after the response. A GitHub account just linked leads to the settings, which show it: a short wait then. */
async function updateStar(user, justLinked) {
  if (!justLinked) {
    after(() => checkStar(user));
    return;
  }
  const check = checkStar(user, { fresh: true });
  after(() => check);
  await Promise.race([check, new Promise((resolve) => setTimeout(resolve, STAR_WAIT_MS))]);
}

// Supabase Auth sends the user back here with a one-time code after the provider's consent screen
export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = safeNextPath(searchParams.get('next'));

  const supabase = await createSupabaseServerClient();
  if (code && supabase && (await checkRateLimit({ headers: Object.fromEntries(request.headers) }, 'auth')).allowed) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      await updateStar(data.user, searchParams.get('link') === 'github');
      return NextResponse.redirect(new URL(next, origin));
    }
    console.error('[Auth] Code exchange failed:', error.message);
  }

  const linked = searchParams.get('link');
  if (linked) {
    const taken = searchParams.get('error_code') === 'identity_already_exists';
    const cancelled = searchParams.get('error') === 'access_denied';
    if (!taken && !cancelled) console.error('[Auth] Link failed:', searchParams.get('error_code'));
    return NextResponse.redirect(linkResultUrl(origin, linked, taken ? 'taken' : cancelled ? 'cancelled' : 'failed'));
  }

  // No code: the user cancelled at the provider, or the provider returned an error
  return NextResponse.redirect(loginErrorUrl(origin, next));
}
