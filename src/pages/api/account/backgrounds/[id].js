import { waitUntil } from '@vercel/functions';
import { enforceRateLimit } from '../../../../utils/rateLimit';
import { requireApiUser } from '../../../../utils/auth/apiClient';
import {
  canKeepBackgrounds,
  deleteKeptBackground,
  deleteLostFiles,
  loadKeptBackgroundFile,
  readUploadedBackground,
  replaceKeptBackground,
} from '../../../../utils/account/keptBackgroundFiles';

export const config = { api: { bodyParser: { sizeLimit: '2mb' } } };

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const GONE = 'This image is no longer in your account.';

async function show(req, res, user, id) {
  try {
    const kept = await loadKeptBackgroundFile(user.id, id);
    if (!kept) return res.status(404).json({ error: GONE });
    res.setHeader('Content-Type', 'image/jpeg');
    // Without its version, the address stays the same when the image is replaced
    if (req.query.v === String(kept.version)) res.setHeader('Cache-Control', 'private, max-age=2592000, immutable');
    return res.status(200).send(kept.image);
  } catch (error) {
    console.error('[Account] Background read failed:', error.message);
    return res.status(502).json({ error: 'Your image could not be loaded' });
  }
}

async function replace(req, res, user, id) {
  if (!req.headers['content-type']?.startsWith('application/json')) {
    return res.status(415).json({ error: 'Send JSON' });
  }
  let image;
  try {
    image = await readUploadedBackground(req.body?.image);
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
  try {
    const kept = await replaceKeptBackground(user.id, id, image);
    return kept ? res.status(200).json({ image: kept }) : res.status(404).json({ error: GONE });
  } catch (error) {
    console.error('[Account] Background not replaced:', error.message);
    return res.status(500).json({ error: 'Could not replace your image. Please try again.' });
  } finally {
    waitUntil(deleteLostFiles(user.id));
  }
}

async function remove(req, res, user, id) {
  try {
    await deleteKeptBackground(user.id, id);
    return res.status(200).json({ deleted: true });
  } catch (error) {
    console.error('[Account] Background not deleted:', error.message);
    return res.status(500).json({ error: 'Could not delete your image. Please try again.' });
  } finally {
    waitUntil(deleteLostFiles(user.id));
  }
}

const ACTIONS = { GET: show, PUT: replace, DELETE: remove };

// One background image kept in the signed-in account: GET (JPEG), PUT { image } (another image, same id), DELETE
export default async function handler(req, res) {
  const action = Object.hasOwn(ACTIONS, req.method) && ACTIONS[req.method];
  if (!action) {
    res.setHeader('Allow', Object.keys(ACTIONS).join(', '));
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!(await enforceRateLimit(req, res, 'account'))) return;

  res.setHeader('Cache-Control', 'private, no-store');
  const { user } = await requireApiUser(req, res);
  if (!user) return;
  if (!canKeepBackgrounds()) return res.status(503).json({ error: 'Images are not available' });

  const { id } = req.query;
  if (!UUID.test(id)) return res.status(404).json({ error: GONE });
  return action(req, res, user, id);
}
