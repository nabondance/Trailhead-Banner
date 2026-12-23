import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '../../../utils/auth/serverClient';
import { mayReadSession, removeAuthCookies } from '../../../utils/auth/session';

// POST only: a GET sign-out could be triggered by any link or prefetch
export async function POST(request) {
  // Checked first: creating the client is enough to refresh an expired session
  const supabase = (await mayReadSession(request)) && (await createSupabaseServerClient());
  // signOut() defaults to 'global', which would end the user's sessions on every device
  if (supabase) await supabase.auth.signOut({ scope: 'local' });
  // Whatever Supabase answered, this browser is signed out
  removeAuthCookies(await cookies());
  return NextResponse.redirect(new URL('/', request.url), { status: 303 });
}
