import { requireAccountRequest } from '../../../utils/auth/apiClient';
import { deleteKeptBackgrounds } from '../../../utils/account/keptBackgroundFiles';
import { deleteLatestBanners } from '../../../utils/account/latestBannerImage';
import { deleteShowcaseFiles, readShowcase, stopShowcase } from '../../../utils/account/showcase';
import { supabase as serviceClient } from '../../../utils/supabaseUtils';

export const config = { api: { bodyParser: { sizeLimit: '16kb' } } };

async function deleteImages(userId) {
  const results = await Promise.allSettled([
    deleteLatestBanners(userId),
    deleteKeptBackgrounds(userId),
    stopShowcase(userId).then((done) => {
      if (!done) throw new Error('Showcased banner not deleted');
    }),
  ]);
  const failed = results.find(({ status }) => status === 'rejected');
  if (failed) throw failed.reason;
}

// POST { confirm: 'delete' }: delete the signed-in account for good. The database removes its `profiles` row and
// detaches its `banners` rows (see docs/accounts.md)
export default async function handler(req, res) {
  const { supabase, user } = await requireAccountRequest(req, res);
  if (!user) return;
  if (req.body?.confirm !== 'delete') return res.status(400).json({ error: 'Type delete to confirm' });
  if (!serviceClient) return res.status(503).json({ error: 'Accounts are not available' });

  // First: once the account is gone, nothing leads to its images anymore
  let showcase;
  try {
    await deleteImages(user.id);
    // Turned on again meanwhile, in another tab
    showcase = await readShowcase(user.id);
  } catch (error) {
    console.error('[Account] Image deletion failed:', error.message);
    return res.status(500).json({ error: 'Could not delete the account. Please try again.' });
  }

  const { error } = await serviceClient.auth.admin.deleteUser(user.id);
  if (error) {
    console.error('[Account] Deletion failed:', error.message);
    return res.status(500).json({ error: 'Could not delete the account. Please try again.' });
  }

  // A banner that was being made or an image being uploaded meanwhile (see keepLatestBanner)
  await deleteImages(user.id).catch((late) => console.error('[Account] Second image deletion failed:', late.message));

  if (showcase) {
    await deleteShowcaseFiles(showcase.folder, new Date()).catch((late) =>
      console.error('[Account] Second showcase deletion failed:', late.message)
    );
  }

  // Clears the session cookies; the session itself went with the user
  await supabase.auth.signOut({ scope: 'local' });
  return res.status(200).json({ deleted: true });
}
