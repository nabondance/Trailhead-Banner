import { waitUntil } from '@vercel/functions';
import { enforceRateLimit } from '../../../../utils/rateLimit';
import { requireApiUser } from '../../../../utils/auth/apiClient';
import {
  addKeptBackground,
  canKeepBackgrounds,
  deleteLostFiles,
  readUploadedBackground,
} from '../../../../utils/account/keptBackgroundFiles';

export const config = { api: { bodyParser: { sizeLimit: '2mb' } } };

// POST { image } (data URL at banner size): keep one more background image in the signed-in account
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  // JSON only: a cross-origin JSON POST needs a CORS preflight, which a plain HTML form cannot send
  if (!req.headers['content-type']?.startsWith('application/json')) {
    return res.status(415).json({ error: 'Send JSON' });
  }
  if (!(await enforceRateLimit(req, res, 'account'))) return;

  res.setHeader('Cache-Control', 'private, no-store');
  const { user } = await requireApiUser(req, res);
  if (!user) return;
  if (!canKeepBackgrounds()) return res.status(503).json({ error: 'Images are not available' });

  let image;
  try {
    image = await readUploadedBackground(req.body?.image);
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
  try {
    const kept = await addKeptBackground(user, image);
    if (!kept) return res.status(409).json({ error: 'Your account is full. Delete an image to keep another one.' });
    return res.status(201).json({ image: kept });
  } catch (error) {
    console.error('[Account] Background not kept:', error.message);
    return res.status(500).json({ error: 'Could not save your image. Please try again.' });
  } finally {
    waitUntil(deleteLostFiles(user.id));
  }
}
