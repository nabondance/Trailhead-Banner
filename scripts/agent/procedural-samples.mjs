// Regenerate the procedural style samples shown in the banner forms (public/assets/procedural/<style>.webp).
// Run after changing a style in src/banner/procedural/: node scripts/agent/procedural-samples.mjs
// The sample profile is made up: a Ranger with mid-range counts and a few certification families.

import { writeFileSync } from 'fs';
import { createCanvas } from '@napi-rs/canvas';
import { buildProceduralData, drawProceduralBackground } from '../../src/banner/procedural/index.js';
import { PROCEDURAL_STYLES } from '../../src/banner/procedural/styles.js';
import { BANNER_SIZES } from '../../src/banner/bannerSizes.js';

const repoRoot = new URL('../../', import.meta.url);
const { width, height, fadeZones } = BANNER_SIZES.standard;
const certs = (product, n) =>
  Array.from({ length: n }, () => ({ product, status: { expired: false, title: 'Active' } }));
const art = buildProceduralData('trailblazer', {
  rankData: { rank: { title: 'Ranger' }, earnedBadgesCount: 450, completedTrailCount: 60 },
  badgesData: { trailheadStats: { superbadgeCount: 8 } },
  certificationsData: {
    certifications: [...certs('Platform', 3), ...certs('Agentforce', 1), ...certs('Data 360', 1), ...certs('Sales', 2)],
  },
});

for (const style of PROCEDURAL_STYLES) {
  const full = createCanvas(width, height);
  drawProceduralBackground(full.getContext('2d'), width, height, style.id, art, fadeZones);
  const sample = createCanvas(width / 2, height / 2);
  sample.getContext('2d').drawImage(full, 0, 0, width / 2, height / 2);
  const webp = await sample.encode('webp', 82);
  writeFileSync(new URL(`public/assets/procedural/${style.id}.webp`, repoRoot), webp);
  console.log(`${style.id}: ${Math.round(webp.length / 1024)} KB`);
}
