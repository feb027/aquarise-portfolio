# Blueprint Riset Teknis Konsep 4: Tactile Fanned Card Deck + Contextual Morphing Bottom Dock (`aquarise.my.id`)

**Tanggal Riset:** 2 Desember 2026  
**Workspace:** `g:\semester 7\portfolio-final`  
**Keputusan Terkunci:** Konsep 4 (*Tactile Fanned Card Deck + Contextual Morphing Bottom Dock*) | **Workflow:** Code-First + Visual Mockup Gate | **Stack Fondasi:** Astro 7 + Vite 8/Rolldown + Tailwind CSS v4  
**Status:** Riset Teknis Selesai (Siap Masuk ke `DESIGN.md` Setelah Keputusan Island & Isi 5 Kartu)

---

## 1. Arsitektur UX & Struktur Konten

- **`/` (Deck Stage):** Judul singkat + 5 kartu kipas taktil (`transform-origin: 50% 165%–220%`, rumus rank `-2..+2`, *neighbor bleed* `20%`, *velocity-seeded throw & snap-back*, `TAP_SLOP = 5px`, *riffle shuffle* tombol `R`, adaptasi *peek card stack* swipe 1:1 di mobile `< 768px`).
- **`/work/[slug]` (Detail Proyek):** Transisi *shared-element* (`transition:name`) langsung dari kartu yang diklik menuju hero proyek; dock bawah berubah kontekstual (`Back`, `Prev/Next`, `Live`, `GitHub`).
- **`/index` (Quick Index):** Panel terpadu bersih ber-hairline `1px` untuk pemindaian cepat oleh rekruter + filter + salin email/unduh CV.
- **`/lab` (Interactive Playground):** Eksperimen/minigame 2D ringan (*lazy-loaded* khusus di halaman ini).
- **Navigasi Global:** **Contextual Morphing Bottom Dock** persisten (`<ClientRouter />` + `transition:persist`) + Command Palette **`⌘K` / `Ctrl+K`** (*dynamic import*, `0 KB` awal) + **Web Audio API procedural micro-sounds** (`0 KB` file MP3, nada pentatonik berdasarkan indeks kartu, tombol mute permanen di sudut kanan atas).

---

## 2. Daftar Library Terverifikasi (Per 2 Desember 2026)

### A. Paket Bersih & Ringan (Direkomendasikan)
- **State Lintas Island:** `nanostores` (`v1.5.5`, `351–844 bytes` brotli) + `@nanostores/persistent`.
- **Morphing Teks Dock:** `torph` (`v0.1.4`, `< 3 KB`, *0 deps*, kompatibel React & Svelte).
- **Rolling Counter (`01 / 05`, metrik):** `@number-flow/react` atau `@number-flow/svelte` (`v0.6.2`, `~3–5 KB`, *0 deps*).
- **Audio Mikro:** Pure Web Audio API (`src/features/audio/sound-engine.ts`, `< 1 KB`, `0 KB` aset audio; referensi pola `sound-library` CLI / `DKTON`).
- **Jika Jalur Astro 7 + React 19.3 Islands (`~55–70 KB` JS awal + lazy `⌘K`):**
  - `@base-ui/react` (`v1.x`, **wajib subpath import** mis. `@base-ui/react/dialog` `~21,7 KB`, referensi styling dari `coss ui` / Cal.com — penerus resmi Origin UI).
  - `motion` (`LazyMotion` + `m` `~6 KB` awal + `domMax` `~28 KB` async untuk `layoutId` & drag).
  - `cmdk` (`v1.1.1`, *lazy-loaded* di dalam `@base-ui/react/dialog`), `sonner` (`v2.0.8`, `~3–5 KB`).
- **Jika Jalur Astro 7 + Svelte 5 Islands (`~15–28 KB` JS total — paling ringan!):**
  - `svelte/motion` (`Spring`) + Native Pointer Events (`< 1,5 KB`) + `torph` + `@number-flow/svelte` + native `<dialog>` / `bits-ui` + `svelte-sonner`.

### B. Yang Dihindari
- `vaul` (redundant jika memakai `@base-ui/react/drawer`), `@use-gesture/react` (redundant dengan Motion `drag` atau Pointer Events), `smoothui` (mencampur Motion + GSAP + orb berat), `skiper-ui` & `cult-ui` (blur/shadow & klise AI SaaS), `howler` / `use-sound` (overkill untuk klik UI), serta `@preact/compat` (konflik dengan library React 19).

---

## 3. Kebutuhan Aset Ringan (Target Total Halaman Awal `< 250 KB`)

1. **Cover 5 Kartu Utama:** Screenshot UI proyek nyata yang di-crop rapi (`.avif`, `25–45 KB`/kartu via Astro `<Image />`) + 1–2 visual SVG/Canvas mikro untuk kartu `Lab`/`About`.
2. **Tekstur & Kilau Permukaan (`0 KB` file eksternal):** Inline SVG `feTurbulence` data-URI statis (`opacity: 0.04`) + CSS `radial-gradient` mengikuti kursor khusus pada kartu aktif (`rank === 0`).
3. **Tipografi (Maks 2 Keluarga, Self-Hosted WOFF2):** 1 variable sans (`Geist` / `Instrument Sans` / `Bricolage Grotesque`, `~50–70 KB`) + opsional 1 mono subset kecil khusus shortcut `⌘K` (semua angka memakai `tabular-nums`).
4. **Identitas & Meta:** 1 monogram SVG `aquarise` (`< 5 KB`), ikon `lucide` terpilih, `favicon.svg`, `og-image.png`, dan `cv.pdf` (*on-demand*).

---

## 4. Arsitektur Modular & Scalable (Feature-Sliced + Content-Driven)

```text
src/
├── content.config.ts          # Astro Content Layer (Zod schema: projects, lab)
├── content/
│   ├── projects/*.mdx         # 1 file MDX + 1 cover AVIF -> otomatis muncul di Deck, /index, /work/[slug], Cmd+K
│   └── lab/*.mdx
├── data/profile.ts            # Identitas ringkas, tautan sosial, & konfigurasi rute dock
├── stores/                    # Nano Stores (<1 KB): deck.ts, audio.ts, theme.ts, command.ts
├── features/                  # Modul fitur independen (pure logic terpisah dari UI)
│   ├── deck/                  # deck-physics.ts, use-deck-controls.ts, DeckCard, FannedDeck
│   ├── dock/                  # dock-routes.ts, ContextualDock (transition:persist)
│   ├── command/               # command-items.ts, CommandPalette (lazy dynamic import)
│   ├── audio/                 # sound-engine.ts (pure Web Audio API, 0 framework deps)
│   └── lab/                   # Eksperimen/minigame terpisah, lazy-loaded hanya di /lab
├── components/
│   ├── ui/                    # Primitif tipis (Dialog, MorphText, NumberCounter, Toast)
│   └── astro/                 # Komponen 0-JS (.astro): CornerHeader, ProjectRow, CaseStudyHero
├── lib/                       # perf-governor.ts, utils.ts
├── layouts/BaseLayout.astro   # <ClientRouter />, persistent Dock, global shortcut, meta OG
├── pages/                     # index.astro, index-list.astro, work/[slug].astro, lab/index.astro, about.astro
└── styles/                    # tokens.css, surfaces.css, transitions.css
```

---

## 5. Keputusan Terbuka Sebelum Menulis `DESIGN.md`

1. **Framework Island di Astro 7:** **Svelte 5** (`~15–28 KB` total JS, paling ngebut di perangkat *low-end*) vs **React 19.3** (`~55–70 KB` awal, ekosistem `@base-ui/react` + `coss ui` + `motion` `layoutId` + `cmdk`).
2. **Isi 5 Kartu Beranda & Toggle Tema:** Konfirmasi 5 kartu yang ingin tampil di layar awal `/` serta apakah ingin menyediakan toggle instan **Studio Dark ↔ Paper Light**.
