import { createCanvas, loadImage } from '@napi-rs/canvas';

const WIDTH = 24;

/** A banner as a WebP of about 100 bytes, to show blurred while the real one loads. */
export async function tinyPreview(png) {
  const image = await loadImage(png);
  const height = Math.round((WIDTH * image.height) / image.width);
  const canvas = createCanvas(WIDTH, height);
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 0, 0, WIDTH, height);
  const webp = await canvas.encode('webp', 50);

  // The encoder adds a color profile four times bigger than the picture: keep only the picture
  const start = webp.indexOf('VP8 ');
  if (start < 0) throw new Error('Unexpected WebP');
  const picture = webp.subarray(start, start + 8 + webp.readUInt32LE(start + 4));
  const header = Buffer.from('RIFF\0\0\0\0WEBP');
  header.writeUInt32LE(picture.length + 4, 4);
  return Buffer.concat([header, picture]);
}
