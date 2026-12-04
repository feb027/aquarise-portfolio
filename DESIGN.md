---
project: aquarise.my.id
owner: Febnawan Fatur Rochman (Aqua / feb027)
updated: 2026-12-02
archetype: Awwwards Editorial Craft x Tactile Game Deck (Concept 4)
stack: Astro 7 + Vite 8/Rolldown + React 19.3 Islands + Tailwind CSS v4 + Nano Stores
---

# DESIGN.md — `aquarise.my.id` Design Contract

## 1. Visual Philosophy
A quiet, tactile studio stage built around a **5-Portal Fanned Card Deck** and a persistent **Contextual Morphing Bottom Dock**, eliminating traditional top navigation bars and generic SaaS templates. Subtle interaction cues draw from modern PC FPS and rhythm UI craft (Destiny 2, Valorant, CS2, osu!: geometric precision, subtle crosshair focus frames, crisp procedural Web Audio ticks, and instant tactile feedback) without neon/RGB clutter.

## 2. Color Tokens (Dual Theme — Studio Dark Default + Paper Light Toggle)

### Studio Dark (`[data-theme="dark"]`, Default)
- `--bg-canvas`: `#131417` (Matte studio charcoal)
- `--bg-surface`: `#1B1D22` (Resting card & panel surface)
- `--bg-surface-elevated`: `#22252C` (Hover/secondary surface)
- `--bg-active-card`: `#F8F8F6` (High-contrast warm matte white active card on deck)
- `--fg-primary`: `#F4F4F2` (Primary text on dark, contrast > 15:1)
- `--fg-secondary`: `#A1A1AA` (Secondary text on dark, contrast > 7:1, WCAG AA+)
- `--fg-muted`: `#8A8F9B` (Tertiary captions on dark, contrast >= 5.2:1)
- `--fg-on-active-card`: `#141518` (Primary ink on warm white active card)
- `--fg-on-active-card-muted`: `#525660` (Secondary ink on active card)
- `--border-hairline`: `rgba(255, 255, 255, 0.09)`
- `--border-strong`: `rgba(255, 255, 255, 0.16)`
- `--accent`: `#049AF4` (Aquarise Deep Light Blue — paired with `#23A9FA` bright highlight and `#0484D1` deep azure)
- `--accent-fg`: `#07131D` (Dark ink over `#049AF4` for > 6.8:1 WCAG AA contrast)
- `--accent-soft`: `rgba(4, 154, 244, 0.15)`

### Paper Light (`[data-theme="light"]`)
- `--bg-canvas`: `#F4F4F0` (Architectural warm paper off-white)
- `--bg-surface`: `#FFFFFF` (Unified crisp panel surface)
- `--bg-surface-elevated`: `#EAEAE4` (Subtle surface tint)
- `--bg-active-card`: `#141518` (High-contrast carbon ink active card on light deck)
- `--fg-primary`: `#141518` (Primary carbon ink)
- `--fg-secondary`: `#525660` (Secondary ink, contrast > 6.5:1)
- `--fg-muted`: `#666B75` (Tertiary metadata, contrast >= 4.8:1)
- `--fg-on-active-card`: `#F4F4F2` (Primary ink on carbon active card)
- `--fg-on-active-card-muted`: `#A1A1AA` (Secondary ink on carbon active card)
- `--border-hairline`: `rgba(20, 21, 24, 0.10)`
- `--border-strong`: `rgba(20, 21, 24, 0.18)`
- `--accent`: `#0484D1` (Deep Light Blue for WCAG AA >= 4.5:1 on white)
- `--accent-fg`: `#FFFFFF`
- `--accent-soft`: `rgba(4, 132, 209, 0.11)`

### Per-Project Adaptive Theme Contract (`/projects` preview & `/work/[slug]`)
Each project `.mdx` supplies `theme: { accent, accentFg, surfaceTint, mood }`.
- `--project-accent` overrides focus highlights, active progress, and primary CTA on `/work/[slug]` and live preview on `/projects`.
- `--project-tint` provides a subtle radial atmospheric wash (`<= 12%` opacity) at top of the project page while preserving WCAG AA `>= 4.5:1` text contrast everywhere.
- Never use generic purple/indigo AI gradients.

## 3. Typography (Strict 2-Family & 3-Size Body Discipline)
- **Primary Sans:** `'Instrument Sans Variable', 'Instrument Sans', -apple-system, BlinkMacSystemFont, sans-serif` (self-hosted WOFF2)
- **Technical Mono (Strictly for keyboard hints `⌘K`, code, and `ms` precision timers):** `'JetBrains Mono Variable', 'JetBrains Mono', ui-monospace, monospace`
- **Hero Display (`<h1>` on `/` & page headers):** `clamp(2rem, 4.6vw, 3.6rem)`, weight `600`, `letter-spacing: -0.035em`, `line-height: 1.06`.
- **3-Size Body Scale Below Hero:**
  1. `--text-heading`: `1.25rem` (`20px`), weight `600`, `letter-spacing: -0.02em`, `line-height: 1.25`
  2. `--text-body`: `0.9375rem` (`15px`), weight `400`, `line-height: 1.6`, max measure `65ch`
  3. `--text-sm`: `0.8125rem` (`13px`), weight `400/500`, `line-height: 1.45` (floor: zero text `< 13px` above the fold)
- **Tabular Numerals:** Mandatory `font-variant-numeric: tabular-nums` on every counter, year, reaction time, accuracy %, and score.
- **Copy Discipline:** Sentence case UI labels, direct benefit-first headlines, zero em-dashes (`—`) or spaced en-dashes (`–`) in HTML/JS copy, zero AI buzzwords.

## 4. Layout, Radius & Anti-Slop Rules
- **No Top Navbar:** Corner-only top anchors (`aquarise` monogram top-left, Sound + Theme toggles top-right). All navigation lives in the persistent **Contextual Morphing Bottom Dock** + `⌘K` Command Palette + 5-Portal Deck on `/`.
- **Zero Card Soup:** Inside `/projects`, `/about`, `/now`, and `/contact`, group sibling items in **unified surfaces with `1px` hairline dividers** rather than stacked bordered cards or nested card-in-card cages.
- **Zero Decorative Clutter:** Start every section directly with `<h1>`/`<h2>` (zero eyebrow kickers), zero non-interactive pill badges/chips over images, zero decorative `01`/`02` prefixes, zero fake `"LIVE"` or `"SCROLL"` dots.
- **Radius Scale:** Pill/dock (`9999px`), small control (`8px`), input/button (`10px`), portal deck card (`20px`), unified panel (`20px`).

## 5. Motion, Transitions & 60 FPS Low-End Budget
- **Compositor-Only Properties:** Animate `transform`, `opacity`, and `clip-path` only; never use `transition: all` or `transition-all`.
- **Critically Damped Springs:** UI controls use `cubic-bezier(0.32, 0.72, 0, 1)` or Motion `{ type: 'spring', bounce: 0, duration: 0.35 }`.
- **Card Deck Physics:** Low rotation pivot (`transform-origin: 50% 180%`), rank formula (`-2..+2`), 20% neighbor bleed, velocity-seeded throw (`stiffness: 60, damping: 16`), snap-back (`stiffness: 520, damping: 32`), `TAP_SLOP = 5px`.
- **Shared-Element Transitions:** Astro `<ClientRouter />` + `transition:persist` on Contextual Bottom Dock, `⌘K`, and Web Audio Engine + `transition:name` for Card-to-Viewport Morph and Project Hero Morph.
- **Low-End Safeguards (ThinkPad T450 & Mid-Tier Android):**
  - No `backdrop-filter: blur()` over animating canvases; dock glass uses subtle opacity + `<= 10px` blur only on the small fixed pill.
  - Inline static SVG grain data-URI (`opacity: 0.035`), specular glare only on active card (`rank === 0`), disabled on `pointer: coarse` and `prefers-reduced-motion: reduce`.
  - Canvas 2D loops (Aim Trainer) clamp `dpr <= 1.5`, run only during active rounds, pause on `visibilitychange` / offscreen, and honor `prefers-reduced-motion: reduce`.
  - Mobile `390x844`: deck switches to swipeable 1:1 peek stack, touch targets `>= 44px`, zero horizontal overflow.
