import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '../../../utils/auth/serverClient';

// POST only: a GET sign-out could be triggered by any link or prefetch
export async function POST(request) {
  const supabase = await createSupabaseServerClient();
  // signOut() defaults to 'global', which would end the user's sessions on every device
  if (supabase) await supabase.auth.signOut({ scope: 'local' });
  return NextResponse.redirect(new URL('/', request.url), { status: 303 });
}
