import { requireAccountRequest } from '../../../utils/auth/apiClient';
import { isLibraryBackground, knownFavorites } from '../../../utils/account/favorites';
import { updateOwnProfile } from '../../../utils/account/updateOwnProfile';

export const config = { api: { bodyParser: { sizeLimit: '16kb' } } };

// POST { background, favorite: true | false }: keep a library background in the signed-in account, or drop it
export default async function handler(req, res) {
  const { supabase, user } = await requireAccountRequest(req, res);
  if (!user) return;
  const { background, favorite } = req.body ?? {};
  if (!isLibraryBackground(background) || typeof favorite !== 'boolean') {
    return res.status(400).json({ error: 'Unknown background' });
  }

  const { value: favorites, problem } = await updateOwnProfile(supabase, user.id, 'favorites', (kept) => {
    const others = knownFavorites(kept).filter((src) => src !== background);
    return favorite ? [background, ...others] : others;
  });
  if (problem) {
    console.error('[Account] Favorites write failed:', problem);
    return res.status(500).json({ error: 'Could not save your favorites. Please try again.' });
  }
  return res.status(200).json({ favorites });
}
