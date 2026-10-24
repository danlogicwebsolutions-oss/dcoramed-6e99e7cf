import { readFileSync } from 'node:fs';

// Public images must be committed: builds must never depend on downloading media.
for (const path of ['public/images/doctors-3.jpg', 'public/images/doctors-fallback.jpg']) {
  const bytes = readFileSync(new URL(`../${path}`, import.meta.url));
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[bytes.length - 2] !== 0xff || bytes[bytes.length - 1] !== 0xd9) {
    throw new Error(`Missing or invalid JPEG: ${path}`);
  }
  console.log(`Image verified: ${path}`);
}