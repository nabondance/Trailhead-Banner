import fs from 'fs';
import path from 'path';
import { getLocal } from '../../../utils/cacheUtils';
import { enforceRateLimit } from '../../../utils/rateLimit';
import { AGENTBLAZER_NAMES, RANK_NAME_PATTERN } from '../../../utils/snowglobeArtwork';

const LOGOS_DIR = path.join(process.cwd(), 'src/assets/logos');

/**
 * Serves repo-stored artwork (high-res first) for ranks and Agentblazer
 * levels. The Trailhead API's imageUrl for these is either low-res or, for
 * Agentblazer, an HTML page — same reason the rewind renderer uses getLocal.
 */
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { type, name, year } = req.query;

  const validName =
    (type === 'Agentblazer' && AGENTBLAZER_NAMES.has(name)) || (type === 'Rank' && RANK_NAME_PATTERN.test(name || ''));
  if (!validName) {
    return res.status(400).json({ error: 'Invalid type or name' });
  }
  if (year && !/^\d{4}$/.test(year)) {
    return res.status(400).json({ error: 'Invalid year' });
  }

  if (!(await enforceRateLimit(req, res, 'snowglobeImage'))) return;

  // Agentblazer art can differ by year (a folder per year); without one, the
  // current art is used. Only existing files are read, so a missing year
  // folder or high-res file doesn't log a read error on every request.
  const yearFilter = type === 'Agentblazer' && year ? year : undefined;
  const variants = [
    ...(yearFilter
      ? [
          ['high', yearFilter],
          ['normal', yearFilter],
        ]
      : []),
    ['high', undefined],
    ['normal', undefined],
  ].filter(([resolution, filter]) =>
    fs.existsSync(path.join(LOGOS_DIR, type, filter || '', resolution === 'high' ? 'high-res' : '', name))
  );

  for (const [resolution, filter] of variants) {
    try {
      const buffer = await getLocal(name, type, resolution, filter);
      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=604800');
      return res.status(200).send(buffer);
    } catch {
      // try the next variant
    }
  }

  return res.status(404).json({ error: 'Local image not found' });
}
