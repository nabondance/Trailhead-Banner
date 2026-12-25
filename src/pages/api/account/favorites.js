import { requireAccountRequest } from '../../../utils/auth/apiClient';
import { isLibraryBackground, knownFavorites } from '../../../utils/account/favorites';

export const config = { api: { bodyParser: { sizeLimit: '16kb' } } };

// POST { background, favorite: true | false }: keep a library background in the signed-in account, or drop it
export default async function handler(req, res) {
  const { supabase, user } = await requireAccountRequest(req, res);
  if (!user) return;
  const { background, favorite } = req.body ?? {};
  if (!isLibraryBackground(background) || typeof favorite !== 'boolean') {
    return res.status(400).json({ error: 'Unknown background' });
  }

  // The user's own session: RLS limits both calls to their row
  const { data: profile, error: readError } = await supabase
    .from('profiles')
    .select('favorites')
    .eq('id', user.id)
    .maybeSingle();
  if (readError || !profile) {
    console.error('[Account] Favorites read failed:', readError?.message ?? 'no profile row');
    return res.status(500).json({ error: 'Could not save your favorites. Please try again.' });
  }

  const others = knownFavorites(profile.favorites).filter((src) => src !== background);
  const favorites = favorite ? [background, ...others] : others;
  const { data: saved, error: writeError } = await supabase
    .from('profiles')
    .update({ favorites })
    .eq('id', user.id)
    .select('id')
    .maybeSingle();
  if (writeError || !saved) {
    console.error('[Account] Favorites write failed:', writeError?.message ?? 'no row updated');
    return res.status(500).json({ error: 'Could not save your favorites. Please try again.' });
  }
  return res.status(200).json({ favorites });
}
