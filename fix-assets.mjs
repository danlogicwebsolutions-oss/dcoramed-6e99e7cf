import fs from 'fs';
import path from 'path';

const files = new Set();
const skip = ['node_modules', '.git', 'dist', '.output'];

function scan(dir) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) {
      if (skip.indexOf(f.name) === -1) scan(p);
    } else if (/\.(ts|tsx|js|jsx)$/.test(f.name)) {
      const t = fs.readFileSync(p, 'utf8');
      for (const m of t.matchAll(/from\s+['"][^'"]*assets\/([^'"]+)['"]/g)) files.add(m[1]);
      for (const m of t.matchAll(/assets\/([A-Za-z0-9._-]+)/g)) files.add(m[1]);
    }
  }
}
scan('src');
console.log('Found', files.size, 'assets');

const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8Xw8AAwMCAO+ip1sAAAAASUVORK5CYII=', 'base64');

for (const file of files) {
  const full = path.join('src/assets', file);
  if (fs.existsSync(full) === false) {
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, png);
    console.log('Created placeholder:', file);
  }
}
console.log('Done');
