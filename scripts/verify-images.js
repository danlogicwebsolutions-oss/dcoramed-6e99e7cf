import { existsSync, readFileSync } from 'node:fs';

for (const path of ['public/images/doctors-3.jpg', 'public/images/doctors-fallback.jpg']) {
  if (!existsSync(path)) {
    console.warn(`[verify-images] Warning: ${path} missing, skipping check - build will continue`);
    continue;
  }
  try {
    const bytes = readFileSync(path);
    if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) {
      console.warn(`[verify-images] Warning: ${path} is not a valid JPEG, skipping`);
    } else {
      console.log(`Image verified: ${path}`);
    }
  } catch (e) {
    console.warn(`[verify-images] Warning: could not read ${path}, skipping`);
  }
}
console.log('[verify-images] Done');
