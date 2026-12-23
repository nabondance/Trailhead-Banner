export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const isAuthConfigured = Boolean(supabaseUrl && supabaseAnonKey);

// The session is only read on the server, so page scripts can't reach it. http:// is for local development
export const authCookieOptions = { httpOnly: true, secure: process.env.NODE_ENV === 'production' };
