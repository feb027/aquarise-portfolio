import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { brotliCompressSync, constants, gzipSync } from 'node:zlib';

const DIST_DIR = join(process.cwd(), 'dist');
const COMPRESSIBLE_EXTS = new Set([
  '.html',
  '.js',
  '.mjs',
  '.css',
  '.svg',
  '.xml',
  '.txt',
  '.md',
  '.json',
  '.webmanifest',
]);
const MIN_BYTES = 512;

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      walk(full, out);
    } else if (st.isFile() && st.size >= MIN_BYTES && COMPRESSIBLE_EXTS.has(extname(entry))) {
      out.push({ path: full, size: st.size });
    }
  }
  return out;
}

const started = performance.now();
const files = walk(DIST_DIR);
let rawTotal = 0;
let brTotal = 0;
let gzTotal = 0;
let written = 0;

for (const file of files) {
  const buf = readFileSync(file.path);
  rawTotal += buf.length;

  const br = brotliCompressSync(buf, {
    params: {
      [constants.BROTLI_PARAM_QUALITY]: 11,
      [constants.BROTLI_PARAM_MODE]: constants.BROTLI_MODE_TEXT,
    },
  });
  const gz = gzipSync(buf, { level: 9 });

  if (br.length < buf.length) {
    writeFileSync(`${file.path}.br`, br);
    brTotal += br.length;
    written += 1;
  } else {
    brTotal += buf.length;
  }

  if (gz.length < buf.length) {
    writeFileSync(`${file.path}.gz`, gz);
    gzTotal += gz.length;
    written += 1;
  } else {
    gzTotal += buf.length;
  }
}

const ms = Math.round(performance.now() - started);
const rawKB = (rawTotal / 1024).toFixed(1);
const brKB = (brTotal / 1024).toFixed(1);
const gzKB = (gzTotal / 1024).toFixed(1);
const brSave = rawTotal > 0 ? Math.round((1 - brTotal / rawTotal) * 100) : 0;

console.log(
  `[precompress] ${files.length} files (${rawKB} KB) -> .br ${brKB} KB (-${brSave}%), .gz ${gzKB} KB (${written} artifacts in ${ms}ms)`
);
