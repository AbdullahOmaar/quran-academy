import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const directory = dirname(fileURLToPath(import.meta.url));
const source = resolve(directory, '../public/og-share-v5.svg');
const destination = resolve(directory, '../public/og-share-v5.jpg');

await sharp(source)
  .resize(1200, 630, { fit: 'fill' })
  .jpeg({ quality: 88 })
  .toFile(destination);

console.log('Prepared Open Graph JPEG:', destination);
