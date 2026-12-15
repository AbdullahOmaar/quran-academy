import { readFile } from 'node:fs/promises';

const path = new URL('../public/og-share-v5.jpg', import.meta.url);
const image = await readFile(path);
const maxBytes = 250 * 1024;
let width = 0;
let height = 0;
let offset = 2;

if (image[0] !== 0xff || image[1] !== 0xd8) {
  throw new Error('og-share-v5.jpg is not a valid JPEG stream');
}
const startOfFrame = new Set([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf]);
while (offset < image.length) {
  if (image[offset] !== 0xff) { offset += 1; continue; }
  while (image[offset] === 0xff) offset += 1;
  const marker = image[offset++];
  if (marker === 0xd9 || marker === 0xda) break;
  if (marker >= 0xd0 && marker <= 0xd7) continue;
  if (offset + 2 > image.length) break;
  const segmentLength = image.readUInt16BE(offset);
  if (startOfFrame.has(marker)) {
    height = image.readUInt16BE(offset + 3);
    width = image.readUInt16BE(offset + 5);
    break;
  }
  offset += segmentLength;
}
if (width !== 1200 || height !== 630) {
  throw new Error(`Expected 1200x630 JPEG, received ${width}x${height}`);
}
if (image.byteLength >= maxBytes) {
  throw new Error(`Expected image below 250 KB, received ${image.byteLength} bytes`);
}
console.log(`og-share-v5.jpg verified: ${width}x${height}, ${image.byteLength} bytes`);
