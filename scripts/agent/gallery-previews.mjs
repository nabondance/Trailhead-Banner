// Write the blurred previews of the gallery images (src/data/galleryPreviews.json): examples, backgrounds and procedural
// styles, by path in public/.
// Usage: node scripts/agent/gallery-previews.mjs   (gallery-refresh.sh runs it)

import { writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { PROCEDURAL_STYLES } from '../../src/banner/procedural/styles.js';
import backgrounds from '../../src/data/banners.json' with { type: 'json' };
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

const paths = [
  ...examplesFile.examples.map(({ id }) => `/assets/examples/${id}.webp`),
  ...backgrounds.map(({ src }) => src),
  ...PROCEDURAL_STYLES.map(({ id }) => `/assets/procedural/${id}.webp`),
];
const previews = {};
for (const path of paths) {
  const image = await loadImage(fileURLToPath(new URL(`public${path}`, repoRoot)));
  const canvas = createCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  // Cropped like the card (object-cover)
  const scale = Math.max(WIDTH / image.width, HEIGHT / image.height);
  const [width, height] = [image.width * scale, image.height * scale];
  ctx.drawImage(image, (WIDTH - width) / 2, (HEIGHT - height) / 2, width, height);
  previews[path] = `data:image/webp;base64,${pictureOnly(await canvas.encode('webp', 50)).toString('base64')}`;
}
writeFileSync(new URL('src/data/galleryPreviews.json', repoRoot), `${JSON.stringify(previews, null, 2)}\n`);
console.log(`Gallery previews: ${Object.keys(previews).length} written`);
