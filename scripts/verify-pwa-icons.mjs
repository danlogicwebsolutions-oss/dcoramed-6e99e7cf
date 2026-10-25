import { readFileSync } from 'node:fs';

const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
for (const [size, limit] of [[192, 100000], [512, 300000]]) {
  const path = new URL(`../public/icons/icon-${size}.png`, import.meta.url);
  const bytes = readFileSync(path);
  if (bytes.length < 24 || !bytes.subarray(0, 8).equals(signature) || bytes.toString('ascii', 12, 16) !== 'IHDR') {
    throw new Error(`Invalid PNG: ${path.pathname}`);
  }
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  if (width !== size || height !== size || bytes.length >= limit) throw new Error(`Invalid icon dimensions or size: ${path.pathname}`);
  console.log(`icon-${size}.png: valid PNG, ${width}x${height}, ${bytes.length} bytes (${(bytes.length / 1024).toFixed(2)} KB)`);
}
const manifest = JSON.parse(readFileSync(new URL('../public/manifest.json', import.meta.url), 'utf8'));
for (const size of [192, 512]) {
  if (!manifest.icons.some((icon) => icon.src === `/icons/icon-${size}.png` && icon.sizes === `${size}x${size}` && icon.type === 'image/png' && icon.purpose === 'any maskable')) throw new Error(`Missing manifest icon ${size}`);
}