/*
 * Post-build step: write maximum-compression .gz siblings next to every text
 * asset in public/ so nginx (gzip_static on) can serve precompressed bytes
 * without spending CPU per request.
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const DIST = path.resolve(__dirname, '..', 'public');
const EXTENSIONS = new Set([
  '.js', '.css', '.html', '.svg', '.json', '.txt', '.map', '.xml', '.webmanifest',
]);
const MIN_BYTES = 1024;

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

let files = 0;
let before = 0;
let after = 0;

for (const file of walk(DIST)) {
  if (!EXTENSIONS.has(path.extname(file))) continue;
  const source = fs.readFileSync(file);
  if (source.length < MIN_BYTES) continue;
  const gz = zlib.gzipSync(source, { level: zlib.constants.Z_BEST_COMPRESSION });
  if (gz.length >= source.length) continue;
  fs.writeFileSync(`${file}.gz`, gz);
  files += 1;
  before += source.length;
  after += gz.length;
}

console.log(
  `compress: ${files} gzip siblings written, ${(before / 1024 / 1024).toFixed(1)}MB -> ${(after / 1024 / 1024).toFixed(1)}MB`,
);
