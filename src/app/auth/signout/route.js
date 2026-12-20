import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '../../../utils/auth/serverClient';

// POST only: a GET sign-out could be triggered by any link or prefetch
export async function POST(request) {
  const supabase = await createSupabaseServerClient();
  if (supabase) await supabase.auth.signOut();
  return NextResponse.redirect(new URL('/', request.url), { status: 303 });
}
