import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUT = join(process.cwd(), '.github', 'assets');
mkdirSync(OUT, { recursive: true });

const THEMES = {
  dark: {
    bg: '#131417',
    card: '#181A1F',
    activeCard: '#F4F4F2',
    activeInk: '#131417',
    border: '#272B35',
    fg: '#F4F4F2',
    muted: '#94A0B4',
    accent: '#23A9FA',
    pillBg: '#181A1F',
  },
  light: {
    bg: '#F4F4F0',
    card: '#FFFFFF',
    activeCard: '#131417',
    activeInk: '#F4F4F2',
    border: '#DCDCE0',
    fg: '#131417',
    muted: '#5C6472',
    accent: '#0484D1',
    pillBg: '#FFFFFF',
  },
};

function escXml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function makePill(label, width, themeName) {
  const t = THEMES[themeName];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="30" viewBox="0 0 ${width} 30" fill="none">
  <rect x="0.75" y="0.75" width="${width - 1.5}" height="28.5" rx="14.25" fill="${t.pillBg}" stroke="${t.border}" stroke-width="1"/>
  <circle cx="15" cy="15" r="3" fill="${t.accent}"/>
  <text x="26" y="19" fill="${t.fg}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, sans-serif" font-size="12" font-weight="600">${escXml(label)}</text>
</svg>`;
}

function makeHero(themeName) {
  const t = THEMES[themeName];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="250" viewBox="0 0 900 250" fill="none">
  <style>
    .title { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, sans-serif; font-weight: 700; letter-spacing: -0.03em; }
    .sub { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, sans-serif; font-weight: 500; }
    .mono { font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
    @keyframes floatCenter { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-5px); } }
    @keyframes pulseDot { 0%, 100% { opacity: 1; } 50% { opacity: 0.45; } }
    .card-center { animation: floatCenter 4.2s ease-in-out infinite; }
    .dot-pulse { animation: pulseDot 2.8s ease-in-out infinite; }
    @media (prefers-reduced-motion: reduce) { .card-center, .dot-pulse { animation: none; } }
  </style>
  <rect x="1" y="1" width="898" height="248" rx="18" fill="${t.bg}" stroke="${t.border}" stroke-width="1.2"/>

  <!-- Brand handle -->
  <circle class="dot-pulse" cx="46" cy="44" r="5" fill="${t.accent}"/>
  <text x="61" y="49" fill="${t.fg}" class="title" font-size="16">aquarise</text>
  <text x="142" y="49" fill="${t.muted}" class="mono" font-size="12">/ febnawanfr.my.id</text>

  <!-- Headline -->
  <text x="42" y="114" fill="${t.fg}" class="title" font-size="34">Interactive code, built to feel alive.</text>
  <text x="42" y="148" fill="${t.muted}" class="sub" font-size="15">Astro 7 · React 19 Islands · Procedural Web Audio · Self-Hosted Caddy Edge</text>

  <!-- Hairline footer metrics -->
  <line x1="42" y1="194" x2="540" y2="194" stroke="${t.border}" stroke-width="1"/>
  <text x="42" y="220" fill="${t.accent}" class="mono" font-size="12">60 FPS LOW-END TARGET</text>
  <text x="218" y="220" fill="${t.muted}" class="mono" font-size="12">· 0 KB AUDIO MP3S · BROTLI -76%</text>

  <!-- Miniature 5-Card Tactile Hand Illustration (symmetric fan) -->
  <g transform="translate(592, 54)">
    <g transform="translate(0, 20) rotate(-14 37 53)">
      <rect width="74" height="106" rx="10" fill="${t.card}" stroke="${t.border}" stroke-width="1.2"/>
      <circle cx="14" cy="16" r="2.5" fill="${t.accent}" opacity="0.65"/>
      <rect x="12" y="76" width="36" height="3" rx="1.5" fill="${t.muted}" opacity="0.35"/>
    </g>
    <g transform="translate(46, 8) rotate(-7 37 53)">
      <rect width="74" height="106" rx="10" fill="${t.card}" stroke="${t.border}" stroke-width="1.2"/>
      <circle cx="14" cy="16" r="2.5" fill="${t.accent}" opacity="0.8"/>
      <rect x="12" y="76" width="42" height="3" rx="1.5" fill="${t.muted}" opacity="0.45"/>
    </g>
    <g transform="translate(152, 8) rotate(7 37 53)">
      <rect width="74" height="106" rx="10" fill="${t.card}" stroke="${t.border}" stroke-width="1.2"/>
      <circle cx="14" cy="16" r="2.5" fill="${t.accent}" opacity="0.8"/>
      <rect x="12" y="76" width="38" height="3" rx="1.5" fill="${t.muted}" opacity="0.45"/>
    </g>
    <g transform="translate(198, 20) rotate(14 37 53)">
      <rect width="74" height="106" rx="10" fill="${t.card}" stroke="${t.border}" stroke-width="1.2"/>
      <circle cx="14" cy="16" r="2.5" fill="${t.accent}" opacity="0.65"/>
      <rect x="12" y="76" width="34" height="3" rx="1.5" fill="${t.muted}" opacity="0.35"/>
    </g>
    <!-- Active Center Card (outer g positions cleanly; inner g floats vertically) -->
    <g transform="translate(94, -6)">
      <g class="card-center">
        <rect width="84" height="118" rx="12" fill="${t.activeCard}" stroke="${t.accent}" stroke-width="1.8"/>
        <circle cx="16" cy="18" r="3" fill="${t.accent}"/>
        <text x="26" y="21" fill="${t.activeInk}" class="title" font-size="10">Projects</text>
        <text x="16" y="54" fill="${t.activeInk}" class="mono" font-size="22" font-weight="700">19</text>
        <rect x="16" y="74" width="52" height="3" rx="1.5" fill="${t.accent}"/>
        <rect x="16" y="86" width="38" height="3" rx="1.5" fill="${t.activeInk}" opacity="0.25"/>
        <rect x="16" y="96" width="46" height="3" rx="1.5" fill="${t.activeInk}" opacity="0.2"/>
      </g>
    </g>
  </g>
</svg>`;
}

function makeFeatureCard(indexLabel, title, line1, line2, metric, themeName) {
  const t = THEMES[themeName];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="292" height="148" viewBox="0 0 292 148" fill="none">
  <rect x="0.75" y="0.75" width="290.5" height="146.5" rx="14" fill="${t.card}" stroke="${t.border}" stroke-width="1.1"/>
  <text x="20" y="30" fill="${t.accent}" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="11" font-weight="600">${escXml(indexLabel)}</text>
  <text x="20" y="56" fill="${t.fg}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, sans-serif" font-size="16" font-weight="700">${escXml(title)}</text>
  <text x="20" y="80" fill="${t.muted}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, sans-serif" font-size="12.5">${escXml(line1)}</text>
  <text x="20" y="98" fill="${t.muted}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, sans-serif" font-size="12.5">${escXml(line2)}</text>
  <line x1="20" y1="116" x2="272" y2="116" stroke="${t.border}" stroke-width="1"/>
  <text x="20" y="134" fill="${t.fg}" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="11">${escXml(metric)}</text>
</svg>`;
}

for (const theme of ['dark', 'light']) {
  writeFileSync(join(OUT, `nav-live-${theme}.svg`), makePill('febnawanfr.my.id', 152, theme));
  writeFileSync(join(OUT, `nav-resume-${theme}.svg`), makePill('Resume', 96, theme));
  writeFileSync(join(OUT, `nav-cv-${theme}.svg`), makePill('ATS CV (PDF)', 124, theme));
  writeFileSync(join(OUT, `nav-llms-${theme}.svg`), makePill('llms.txt', 96, theme));

  writeFileSync(join(OUT, `hero-${theme}.svg`), makeHero(theme));

  writeFileSync(
    join(OUT, `card-ui-${theme}.svg`),
    makeFeatureCard(
      '01 · SURFACE',
      'Tactile Card Hand & Worlds',
      '5-card spring deck, kinetic index,',
      '19 bespoke project sandboxes & 404.',
      '4 layout variants · 60 FPS',
      theme
    )
  );
  writeFileSync(
    join(OUT, `card-audio-${theme}.svg`),
    makeFeatureCard(
      '02 · FOLEY',
      'Procedural Web Audio',
      'Cardstock flicks, deck gather,',
      '& 17 SVG-synced transition sounds.',
      '0 KB external MP3s',
      theme
    )
  );
  writeFileSync(
    join(OUT, `card-edge-${theme}.svg`),
    makeFeatureCard(
      '03 · INFRA & GEO',
      'Self-Hosted Caddy Edge',
      'Brotli precompression, CSP, atomic',
      'symlink deploy & text/markdown API.',
      '-76% payload · GoAccess logs',
      theme
    )
  );
}

console.log('[readme-assets] Generated 16 dark/light theme-aware SVGs in .github/assets/');
