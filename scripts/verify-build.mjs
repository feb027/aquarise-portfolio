import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';

const ROOT = process.cwd();
const DIST = join(ROOT, 'dist');
const SITE_ORIGIN = 'https://febnawanfr.my.id';
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const errors = [];

function fail(msg) {
  errors.push(msg);
}

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) walk(full, out);
    else if (st.isFile()) out.push(full);
  }
  return out;
}

function resolveDistPath(urlPath) {
  const clean = urlPath.split('#')[0].split('?')[0];
  if (!clean || clean === '/') return join(DIST, 'index.html');
  const trimmed = clean.replace(/^\/+/, '');
  const exact = join(DIST, trimmed);
  if (existsSync(exact) && statSync(exact).isFile()) return exact;
  const asDir = join(DIST, trimmed, 'index.html');
  if (existsSync(asDir) && statSync(asDir).isFile()) return asDir;
  return null;
}

// 1. Required root artifacts
const requiredFiles = [
  'index.html',
  '404.html',
  'sitemap.xml',
  'rss.xml',
  'robots.txt',
  'llms.txt',
  'llms-full.txt',
  'cv-febnawan.pdf',
  'site.webmanifest',
  'favicon.ico',
  'og-card.png',
];

for (const rel of requiredFiles) {
  const full = join(DIST, rel);
  if (!existsSync(full) || statSync(full).size === 0) {
    fail(`Missing or empty required artifact: dist/${rel}`);
  }
}

// 2. Validate sitemap.xml & rss.xml
const sitemapPath = join(DIST, 'sitemap.xml');
if (existsSync(sitemapPath)) {
  const xml = readFileSync(sitemapPath, 'utf8');
  const locMatches = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  if (locMatches.length < 25) {
    fail(`sitemap.xml expected >= 25 URLs, got ${locMatches.length}`);
  }
  if (!xml.includes('</urlset>')) {
    fail('sitemap.xml missing closing </urlset>');
  }
  for (const loc of locMatches) {
    if (!loc.startsWith(SITE_ORIGIN)) {
      fail(`sitemap.xml contains non-canonical origin: ${loc}`);
    }
    const relPath = loc.slice(SITE_ORIGIN.length) || '/';
    if (!resolveDistPath(relPath)) {
      fail(`sitemap.xml URL does not resolve in dist/: ${loc}`);
    }
  }
}

const rssPath = join(DIST, 'rss.xml');
if (existsSync(rssPath)) {
  const rss = readFileSync(rssPath, 'utf8');
  const items = rss.match(/<item>/g) ?? [];
  if (items.length < 3 || !rss.includes('</rss>')) {
    fail(`rss.xml invalid or has too few items (${items.length})`);
  }
}

// 3. Validate all generated dynamic OG PNGs (magic header + 1200x630 IHDR)
const ogFiles = walk(join(DIST, 'og')).filter((f) => extname(f) === '.png');
if (ogFiles.length < 25) {
  fail(`Expected >= 25 dynamic OG PNG files in dist/og, got ${ogFiles.length}`);
}
for (const pngFile of ogFiles) {
  const buf = readFileSync(pngFile);
  if (buf.length < 24 || !buf.subarray(0, 8).equals(PNG_MAGIC)) {
    fail(`Invalid PNG header: ${pngFile}`);
    continue;
  }
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  if (width !== 1200 || height !== 630) {
    fail(`Unexpected OG PNG dimensions ${width}x${height} in ${pngFile} (expected 1200x630)`);
  }
}

// 4. Validate all Markdown twins
const mdFiles = walk(DIST).filter((f) => extname(f) === '.md');
if (mdFiles.length < 22) {
  fail(`Expected >= 22 per-page .md twin files (19 projects + 3 notes), got ${mdFiles.length}`);
}
for (const mdFile of mdFiles) {
  const content = readFileSync(mdFile, 'utf8');
  if (!content.startsWith('---\n')) {
    fail(`Markdown twin missing YAML frontmatter: ${mdFile}`);
  }
  if (content.includes('aquarise.my.id')) {
    fail(`Stale domain aquarise.my.id found in ${mdFile}`);
  }
}

// 5. Validate HTML pages: og:image, markdown alternate, internal links, stale domains
const htmlFiles = walk(DIST).filter((f) => extname(f) === '.html');
for (const htmlFile of htmlFiles) {
  const relFile = htmlFile.slice(DIST.length + 1).replace(/\\/g, '/');
  const html = readFileSync(htmlFile, 'utf8');

  if (html.includes('aquarise.my.id')) {
    fail(`Stale domain aquarise.my.id found in dist/${relFile}`);
  }

  const ogMatch = html.match(/property="og:image"\s+content="([^"]+)"/);
  if (!ogMatch) {
    fail(`Missing og:image meta tag in dist/${relFile}`);
  } else {
    const ogUrl = ogMatch[1];
    if (!ogUrl.startsWith(SITE_ORIGIN)) {
      fail(`og:image has unexpected origin in dist/${relFile}: ${ogUrl}`);
    } else if (!resolveDistPath(ogUrl.slice(SITE_ORIGIN.length))) {
      fail(`og:image target missing in dist/ for dist/${relFile}: ${ogUrl}`);
    }
  }

  const mdAlt = html.match(/rel="alternate"\s+type="text\/markdown"[^>]*href="([^"]+)"/);
  if (mdAlt && !resolveDistPath(mdAlt[1])) {
    fail(`Markdown alternate target missing in dist/ for dist/${relFile}: ${mdAlt[1]}`);
  }

  // Check internal links (skip mailto:, http:, //, #)
  for (const m of html.matchAll(/href="(\/[^"]*)"/g)) {
    const href = m[1];
    if (href.startsWith('//')) continue;
    if (!resolveDistPath(href)) {
      fail(`Broken internal link in dist/${relFile}: ${href}`);
    }
  }
}

// 6. Validate README SVG assets in .github/assets/
const svgDir = join(ROOT, '.github', 'assets');
if (existsSync(svgDir)) {
  const svgs = walk(svgDir).filter((f) => extname(f) === '.svg');
  for (const svgFile of svgs) {
    const content = readFileSync(svgFile, 'utf8');
    if (!content.trim().startsWith('<svg') || !content.includes('</svg>')) {
      fail(`Malformed SVG structure: ${svgFile}`);
    }
    if (/&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-fA-F]+;)/.test(content)) {
      fail(`Unescaped '&' entity in SVG: ${svgFile}`);
    }
  }
}

if (errors.length > 0) {
  console.error(`[verify-build] FAILED with ${errors.length} error(s):`);
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `[verify-build] PASS — ${htmlFiles.length} HTML pages, ${ogFiles.length} OG PNGs (1200x630), ${mdFiles.length} Markdown twins, XML & links verified.`
);
