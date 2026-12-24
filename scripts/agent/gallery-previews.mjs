// Write the blurred previews of the gallery examples (src/data/examplePreviews.json) from public/assets/examples/*.webp.
// Usage: node scripts/agent/gallery-previews.mjs   (gallery-refresh.sh runs it)

import { writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import examplesFile from '../../src/data/examples.json' with { type: 'json' };

const WIDTH = 24;
const HEIGHT = 6;
const repoRoot = new URL('../../', import.meta.url);

// The encoder adds a color profile four times bigger than the picture: keep only the picture
function pictureOnly(webp) {
  const start = webp.indexOf('VP8 ');
  const picture = webp.subarray(start, start + 8 + webp.readUInt32LE(start + 4));
  const header = Buffer.from('RIFF\0\0\0\0WEBP');
  header.writeUInt32LE(picture.length + 4, 4);
  return Buffer.concat([header, picture]);
}

const previews = {};
for (const { id } of examplesFile.examples) {
  const image = await loadImage(fileURLToPath(new URL(`public/assets/examples/${id}.webp`, repoRoot)));
  const canvas = createCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 0, 0, WIDTH, HEIGHT);
  previews[id] = `data:image/webp;base64,${pictureOnly(await canvas.encode('webp', 50)).toString('base64')}`;
}
writeFileSync(new URL('src/data/examplePreviews.json', repoRoot), `${JSON.stringify(previews, null, 2)}\n`);
console.log(`Gallery previews: ${Object.keys(previews).length} written`);
