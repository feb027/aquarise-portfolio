<p align="center">
  <a href="https://febnawanfr.my.id"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/assets/nav-live-dark.svg"><source media="(prefers-color-scheme: light)" srcset="./.github/assets/nav-live-light.svg"><img alt="Live at febnawanfr.my.id" src="./.github/assets/nav-live-dark.svg" width="152" height="30"></picture></a>
  <a href="https://febnawanfr.my.id/resume/"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/assets/nav-resume-dark.svg"><source media="(prefers-color-scheme: light)" srcset="./.github/assets/nav-resume-light.svg"><img alt="Interactive Resume" src="./.github/assets/nav-resume-dark.svg" width="96" height="30"></picture></a>
  <a href="https://febnawanfr.my.id/cv-febnawan.pdf"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/assets/nav-cv-dark.svg"><source media="(prefers-color-scheme: light)" srcset="./.github/assets/nav-cv-light.svg"><img alt="Download ATS CV PDF" src="./.github/assets/nav-cv-dark.svg" width="124" height="30"></picture></a>
  <a href="https://febnawanfr.my.id/llms.txt"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/assets/nav-llms-dark.svg"><source media="(prefers-color-scheme: light)" srcset="./.github/assets/nav-llms-light.svg"><img alt="Machine-readable llms.txt" src="./.github/assets/nav-llms-dark.svg" width="96" height="30"></picture></a>
</p>

<p>
  <a href="https://febnawanfr.my.id">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/hero-dark.svg?v=2">
      <source media="(prefers-color-scheme: light)" srcset="./.github/assets/hero-light.svg?v=2">
      <img alt="aquarise — Interactive software engineering portfolio of Febnawan Fatur Rochman" src="./.github/assets/hero-dark.svg?v=2" width="100%">
    </picture>
  </a>
</p>

<p>
  Personal software engineering portfolio of <strong>Febnawan Fatur Rochman</strong> (<a href="https://febnawanfr.my.id">febnawanfr.my.id</a>). Built with <strong>Astro 7</strong>, <strong>React 19 Islands</strong>, <strong>Tailwind CSS v4</strong>, and <strong>pure Web Audio synthesis</strong> to hold 60 FPS on modest hardware while serving 19 domain-authentic interactive project showcases, a XeLaTeX-compiled ATS resume, and Agent-Era GEO endpoints.
</p>

<p><a href="https://febnawanfr.my.id/projects/"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/assets/card-ui-dark.svg?v=2"><source media="(prefers-color-scheme: light)" srcset="./.github/assets/card-ui-light.svg?v=2"><img alt="01 Tactile Card Hand and 19 Bespoke Project Worlds" src="./.github/assets/card-ui-dark.svg?v=2" width="32.6%"></picture></a> <a href="https://febnawanfr.my.id/lab/"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/assets/card-audio-dark.svg?v=2"><source media="(prefers-color-scheme: light)" srcset="./.github/assets/card-audio-light.svg?v=2"><img alt="02 Procedural Web Audio Foley with 0 KB MP3s" src="./.github/assets/card-audio-dark.svg?v=2" width="32.6%"></picture></a> <a href="https://febnawanfr.my.id/llms.txt"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/assets/card-edge-dark.svg?v=2"><source media="(prefers-color-scheme: light)" srcset="./.github/assets/card-edge-light.svg?v=2"><img alt="03 Self-Hosted Caddy Edge with Brotli and Agent Markdown API" src="./.github/assets/card-edge-dark.svg?v=2" width="32.6%"></picture></a></p>

## Quick Start

```bash
pnpm install
pnpm dev            # Local dev server at http://localhost:4321
pnpm test           # Vitest unit tests (deck physics & aim engine)
pnpm check          # Astro + TypeScript strict diagnostics
pnpm build          # Static Astro build + Brotli/Gzip precompression
```

## Explore Under the Hood

<details open>
  <summary><samp>Architecture &amp; Self-Hosted Edge Delivery Pipeline</samp></summary>

```mermaid
flowchart LR
    U["Browser / AI Agent"] --> CF["Cloudflare Edge Tunnel"]
    CF --> CADDY["Caddy :80 on Ubuntu Homelab"]
    CADDY -->|"Accept: text/markdown"| LLMS["/llms.txt (Markdown)"]
    CADDY -->|"/healthz"| HZ["200 JSON Status"]
    CADDY -->|"precompressed .br / .gz"| CUR["Atomic Symlink (current)"]
    CADDY -->|"missing route"| NF["HTTP 404 + Draggable Card"]
    CADDY -->|"JSON structured logs"| GA["GoAccess 1.8.1 TUI"]
```

- **Zero-Downtime Atomic Deploy (`pnpm ship`):** Runs `pnpm test`, `pnpm check`, `pnpm build` + `scripts/precompress.mjs` (Brotli q11 + Gzip l9, **-76% static payload**), uploads via SSH key without `sudo`, swaps `/var/www/portfolio-final/current` atomically, retains the last 3 releases, and verifies live `200`/`404` endpoints.
- **Instant Rollback (`pnpm rollback`):** Points `current` back to the previous release directory in < 1 second.
- **Privacy-First Analytics (`pnpm stats` / `pnpm stats:summary`):** Reads rotated Caddy JSON logs on-demand via GoAccess (`0 MB` resident daemon RAM).

</details>

<details>
  <summary><samp>Interactive Surfaces &amp; Key Routes</samp></summary>

| Route | Purpose | Interactive Craft |
| :--- | :--- | :--- |
| `/` | Home Card Deck | Symmetric 5-card spring hand (desktop) + full-bleed touch fan (mobile), live constellation canvas, real cardstock Web Audio foley |
| `/projects/` | Work Archive | Single-line Awwwards kinetic index with sibling dimming, spring cursor-follow preview, and visual-first `Gallery` view |
| `/work/[slug]/` | 19 Case Studies | 4 distinct page architectures (`split-dossier`, `studio-console`, `telemetry-hud`, `canvas-workbench`) + 17 custom interactive demos |
| `/lab/` | Physics Sandbox | Full-viewport 60 FPS canvas: Elastic Strings, Gravity Orbs, Kinetic Ribbon, Magnetic Field, Ripple Grid, and FPS/osu! Aim |
| `/resume/` | Interactive CV | Role-lens highlighter (`Full-Stack` / `Systems` / `AI`), verified credentials, and 1-page XeLaTeX ATS PDF (`/cv-febnawan.pdf`) |
| `/about/` & `/now/` | Story & Log | Interactive Trajectory Scrubber, Stack-to-Project Magnet, scroll-filling changelog rail, and cursor-reactive SVG note headers |
| `/contact/` | Direct Signal | One-click copy email (immune to Cloudflare obfuscation), 24-hour WIB vs Visitor timezone scrubber |
| `/404` | Missing Card | Draggable, spring-snapping 404 card dealt off the table with cardstock foley |

</details>

<details>
  <summary><samp>Agent-Era SEO / GEO &amp; Discovery Endpoints</samp></summary>

- **Structured Entity Graph:** Server-rendered JSON-LD (`@id: https://febnawanfr.my.id/#person`) linking `Person`, `WebSite`, `ProfilePage`, `SoftwareSourceCode`, `BlogPosting`, and `BreadcrumbList`.
- **Machine-Readable Endpoints:**
  - [`/llms.txt`](https://febnawanfr.my.id/llms.txt) & [`/llms-full.txt`](https://febnawanfr.my.id/llms-full.txt) — generated directly from Astro content collections at build time.
  - HTTP content negotiation: sending `Accept: text/markdown` to `/` returns `/llms.txt` directly as `text/markdown`.
  - [`/sitemap.xml`](https://febnawanfr.my.id/sitemap.xml), [`/rss.xml`](https://febnawanfr.my.id/rss.xml), [`/robots.txt`](https://febnawanfr.my.id/robots.txt), and [`/site.webmanifest`](https://febnawanfr.my.id/site.webmanifest).

</details>

<details>
  <summary><samp>Repository Layout &amp; Rebuilding the LaTeX CV</samp></summary>

```text
├── cv/                     # Reproducible 1-page ATS XeLaTeX source (cv-febnawan.tex)
├── public/                 # Static icons, PWA manifest, OG card, compiled CV PDF, WebP screenshots
├── scripts/
│   ├── precompress.mjs     # Zero-dep Node zlib Brotli/Gzip precompressor
│   ├── deploy.ps1          # Atomic SSH zero-downtime release + rollback + live verify
│   └── generate-readme-assets.mjs
└── src/
    ├── content/            # Typed Astro collections: 19 projects (.mdx) & engineering notes
    ├── features/           # Deck, Lab, Projects (17 worlds), Audio Foley, Resume, 404, Command Palette
    ├── layouts/            # BaseLayout with View Transitions, Skip-to-Content, OG & JSON-LD
    └── pages/              # Static routes + sitemap.xml, rss.xml, llms.txt, llms-full.txt
```

To recompile the 1-page ATS PDF after editing `cv/cv-febnawan.tex`:

```bash
xelatex -output-directory=cv cv/cv-febnawan.tex
cp cv/cv-febnawan.pdf public/cv-febnawan.pdf
```

To regenerate the dark/light README SVGs after editing copy or metrics:

```bash
node scripts/generate-readme-assets.mjs
```

</details>

---

<sub>Built and self-hosted by <a href="https://github.com/feb027">Febnawan Fatur Rochman</a> · Tasikmalaya, Indonesia</sub>
