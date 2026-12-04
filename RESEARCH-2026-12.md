# Riset Pembuatan Portofolio Unik, Interaktif, dan Ringan (`aquarise.my.id`)

**Tanggal Riset:** 2 Desember 2026  
**Workspace:** `g:\semester 7\portfolio-final`  
**Status:** Fase Riset Selesai (Belum Implementasi Kode)  
**Target Profil:** Febnawan Fatur Rochman (`Aqua` / `feb027`) — Web Development, Computer Vision / Edge AI, Automotive & Embedded Systems, Gaming & Tech  
**Target Performa:** 60 FPS stabil di perangkat *low-end* (ThinkPad T450 / Intel HD 5500 & Android kelas menengah), nol preloader, bebas AI slop, berkarakter Awwwards.

---

## 1. Diagnosa `aquarise.my.id` Saat Ini

Berdasarkan inspeksi langsung situs aktif `https://aquarise.my.id/`:
- **Preloader menghalangi konten (`4% LOADING EXPERIENCE`):** Studi [Mateusz Muszarski (5 Okt 2026)](https://muszarski.com/en/blog/case-study) terhadap 20 situs pemenang Awwwards SOTD di ponsel *throttled* menunjukkan hanya 8 dari 20 yang bisa dipakai dalam `< 3 detik`. Situs yang meraih skor tinggi pada faktor *Wow* sekaligus *Practicality* selalu menampilkan link proyek di layar pertama tanpa preloader dan tanpa *scroll-jacking*.
- **Struktur narasi terlalu umum:** Bagian `MY JOURNEY` (`The Spark / Frontend Love / Full Stack / The Future`) masih mengikuti pola standar portofolio developer 2023–2024 sehingga belum menonjolkan keunikan nyata lintas domain Febnawan (`YOLO26 INT8`, `ESP32/CAN-Bus`, `Rust Audio`, dan game).
- **Beban `PLAYGROUND` berlapis (`EXP_01..04`):** Beberapa kanvas/eksperimen di halaman pembuka rentan menghabiskan siklus CPU/iGPU jika tidak dihentikan otomatis saat *idle* atau keluar viewport.

---

## 2. Referensi Portofolio Unik & Ringan (2025–2026)

1. **EddyOS (Eddy Naboulet)** — [Awwwards HM (Okt 2026)](https://www.awwwards.com/sites/eddyos-eddy-naboulet): OS CRT retro amber, potret piksel reaktif kursor, *timeline* Git, suara mikro, dan halaman 404 yang bisa dimainkan.
2. **DKTON** — [Codrops (Nov 2026)](https://tympanus.net/codrops/2026/11/12/dkton/): Meja *mixing* hardware interaktif + instrumen Web Audio di *footer* (`0 KB` file audio, skala pentatonik minor).
3. **Mateusz Muszarski** — [Case Study (Okt 2026)](https://muszarski.com/en/blog/case-study): Astro tanpa preloader dengan 4 shader *zero-library* (`Dither field`, `Contour lines`, `Riso prints`, `Goo`) yang aktif sesudah teks tampil dan berhenti saat di luar layar.
4. **PORTFOLIO ZXC** — [Awwwards HM (Agu 2026)](https://www.awwwards.com/sites/portfolio-zxc): Navigasi utama berupa keyboard taktil interaktif + stiker klik.
5. **PeterOravec.com** — [Awwwards HM (Mar 2026)](https://www.awwwards.com/sites/peteroravec-com-portfolio): Peta game 2D *pixel-art* ringan dengan shader 2D alih-alih 3D berat.
6. **PortfolioWeb XP** — [DEV Challenge (Feb 2026)](https://dev.to/mewmewdevart/i-built-a-retro-gamified-portfolio-yes-with-pixel-art-games-windows-95-vibes-589k): Pemilih tingkat imersi (`Full Experience / Resume / Desktop / Video Game`) + aksesibilitas keyboard penuh.
7. **Glenn Catteeuw** — [Awwwards SOTD (Jan 2026)](https://www.awwwards.com/sites/glenn-catteeuw-portfolio-1) & **Au-rel.io** — [Codrops (Nov 2026)](https://tympanus.net/codrops/2026/11/09/au-rel-io): Monokrom bersih, grid modular, dan transisi tampilan presisi.
8. **Evan Cook** (`evancook.dev`), **Rauno Freiberg** (`rauno.me`), **Paco Coursey** (`paco.me`): Mainan *synth* pentatonik instan di hero, *spring dock*, dan `cmdk`.

---

## 3. Stack Teknologi Web, Animasi Smooth & Benchmark Performa (Per 2 Des 2026)

### A. Framework & Web Platform Native
- **Astro 7.0 (rilis 22 Jun 2026) + Vite 8 / Rolldown:** Compiler `.astro` & Markdown berbasis Rust, *zero-JS by default*, hidrasi selektif per komponen interaktif (`client:visible` / `client:idle`).
- **React 19.3 (stabil 9 Sep 2026) / Next.js 16.4:** `<ViewTransition>` resmi stabil (menghemat ~38,6 KB gzipped JS dibanding Motion untuk transisi rute/shared-element pada pengujian LogRocket Sep 2026).
- **Tailwind CSS v4 (v4.3):** Engine Rust mikrodetik, CSS-first `@theme`, `@starting-style`, container queries, warna P3.
- **CSS Scroll-Driven Animations (`scroll()`, `view()`):** Resmi **Baseline Newly Available sejak 27 Okt 2026** (Chrome/Edge 115+, Safari 26, Firefox 159). Berjalan di *compositor thread* (`0 KB` JS, p99 Moto G Power `6,2 ms`, drop rate `0,1%`).
- **View Transitions API & Navigation API:** Same-document View Transitions Baseline sejak 14 Okt 2025; Navigation API Baseline sejak 13 Jan 2026; Cross-document (`@view-transition { navigation: auto; }`) didukung Chrome/Edge 126+ & Safari 18.2+ (degradasi instan di Firefox).
- **Web Audio API 1.1 (W3C Sep 2026):** Sintesis klik mekanis dan nada pentatonik dalam ~15 baris kode (`OscillatorNode` + `GainNode`), tanpa mengunduh file MP3.

### B. Benchmark Library Grafis & Animasi di Perangkat Low-End
| Opsi | Ukuran Runtime | Realitas Performa Low-End (2026) | Keputusan |
| :--- | :--- | :--- | :--- |
| **CSS Scroll-Driven + View Transitions** | 0–4 KB | p99 Moto G Power `6,2 ms` | **Default utama** |
| **Canvas 2D / Custom GLSL / `@paper-design/shaders`** | Beberapa KB (*0 deps*) | Stabil **60 FPS** di Android & iGPU lama | **Utama untuk efek visual khas** |
| **Motion v14 (`LazyMotion` + `m`)** | `< 4,6 KB` awal + `15 KB` `domAnimation` | Sangat mulus untuk *spring* UI & `layoutId` | **Utama untuk micro-interaction UI** |
| **GSAP (Gratis penuh sejak Apr 2025)** | ~23–35 KB | Main-thread `rAF`; kuat untuk `SplitText`/`MorphSVG` | Opsional terbatas |
| **Unicorn Studio (`unicornstudio` npm, Nov 2026)** | ~57 KB gzip | Fitur *Flatten*, *idle-stop*, cap FPS/DPI, MCP | Opsional untuk shader cepat |
| **Rive (`canvas-lite` / `webgl2`)** | `222 KB` – `648 KB` Brotli | p99 Moto G Power `13,6 ms` (jauh di atas `lottie-web` SVG `58,7 ms`); versi gratis ada *splash screen* | Opsional *lazy-load* saja |
| **Spline (`@splinetool/runtime`)** | ~275 KB gzip + scene | Rawan stutter di ponsel murah | **Hindari** |
| **3D Gaussian Splatting (`Spark 2.0`, `WebSplatter`)** | Engine 3D + `.spz`/`.sog` | `WebSplatter` (Feb 2026): `151,2 ms/frame` (~6,6 FPS) di Intel NUC iGPU | **Hanya modal *opt-in***, bukan hero |

### C. Katalog Komponen Spesialis Ringan
- `@base-ui/react` (subpath import, mis. `@base-ui/react/dialog`), `coss ui` (penerus Origin UI di atas Base UI), `NumberFlow`, `Torph`, `cmdk`, `AutoAnimate` (~3,2 KB), `Sonner`.

---

## 4. Paper Akademik (2025–2026) & Pipeline Aset Gen-AI Bebas AI Slop

### A. Paper Terverifikasi
- **OmniSVG** (*NeurIPS 2025*), **StarVector** (*CVPR 2025*), **LLM4SVG** (*CVPR 2025*), **InternSVG** (*arXiv Okt 2025*): Generasi SVG semantik berlapis dan konsisten lintas karakter/gaya.
- **Comparative Study of Text-to-SVG** (*ACM Apr 2026*): Di batas ukuran file ketat, difusi raster diikuti vektorisasi bersih masih lebih kuat dari penulisan kode SVG mentah oleh LLM.
- **Hölder Dither** (*arXiv Nov 2026*): Dithering artistik prosedural berbasis *generalized means* di browser untuk menyatukan foto asli/aset ke gaya cetak konsisten.
- **Abstraction in Style (AiS)** (*SIGGRAPH 2026*): Keunikan gaya datang dari siluet, bobot garis, dan komposisi, bukan tekstur/kilap.
- **Texel Splatting** (*arXiv Mar 2026*) & **Voxify3D** (*arXiv Apr 2026*): 3D *pixel-art* stabil untuk *pre-bake* sprite/diorama ringan.
- **ShaderAgent** (*arXiv Sep 2026*): Sintesis shader prosedural kompak pengganti tekstur berat.
- **Generative and Malleable User Interfaces** (*CHI 2025*, UC San Diego): Satu model data proyek terstruktur yang bisa merender berbagai tampilan (*Quick Index* vs *Engineering Deep-Dive* vs *Interactive Sandbox*).
- **WebSplatter** (*arXiv Feb 2026*), **Mobile-GS** (*ICLR 2026*), **Visionary** (*arXiv Des 2025*): Peta batas nyata WebGPU 3DGS & inferensi ONNX di browser.

### B. Pipeline Aset Gen-AI Anti-Slop
1. **Recraft V4 / V4.1 Vector + V4 Styles (`style_id`):** Menghasilkan SVG vektor asli siap edit (bukan bitmap tertanam) dengan konsistensi gaya ketat dari 1 gambar referensi utama, lalu optimasi dengan SVGO.
2. **Foto Asli + Unifikasi Shader Deterministik:** Gunakan foto/tangkapan layar nyata proyek Febnawan (`ESP32-S3`, `ECUSniff`, `YOLO26`, `Mydria`) lalu terapkan satu shader Bayer/Hölder dither atau halftone seragam.
3. **Art Direction Berbasis Referensi Nyata + Ban-List** (`rgourley/art-direction`, `candede.com` Jul 2026): Kunci gaya lewat referensi konkret + daftar larangan negatif + file `DESIGN.md` di root proyek.

---

## 5. Checklist Engineering 60 FPS di Perangkat Low-End

1. Hindari `backdrop-filter: blur()` di atas kanvas yang redraw tiap frame; batasi hanya pada 1 *sticky header* kecil. Jika memakai panel semi-transparan di atas kanvas, pertahankan GPU layer promotion (`transform: translate3d(0,0,0)`).
2. Hindari `mix-blend-mode` layar penuh dan blob blur yang bergerak saat scroll.
3. Clamp DPR (`Math.min(window.devicePixelRatio, 1.5)`, atau `1` untuk dither/piksel) + *one-way FPS governor* (turunkan skala jika FPS `< 45` selama 2 detik; reset jendela FPS setelah *idle*).
4. Hentikan `requestAnimationFrame` saat *idle*, saat kanvas di luar layar (`IntersectionObserver`), dan saat tab tidak aktif (`visibilitychange`), serta reset `dt` saat aktif kembali.
5. Gunakan scroll native + CSS `scroll()`/`view()`, cache `getBoundingClientRect()` hanya di `ResizeObserver`, dan jangan memutasi CSS custom property di `:root` tiap frame.
6. Pakai `content-visibility: auto; contain-intrinsic-size: auto 900px;` untuk bagian bawah halaman, `contain: content` pada widget, tombol Pause/Mute eksplisit (WCAG 2.2.2), dan hormati `prefers-reduced-motion`.

---

## 6. Workflow Desain 2026: Figma Plugin vs Code-First

- **Rekomendasi Utama (Solo Developer):** **Code-First + Visual-First Mockup Gate (`image-generator`) + `DESIGN.md` + `ui-critic`**. Nol biaya langganan, nol friksi handoff, dan langsung menguji interaksi 60 FPS/Canvas/Audio/ViewTransition nyata di browser.
- **Kapan Figma MCP Server (+ Code Connect) Layak Dipakai:** Jika Febnawan ingin menggeser layout secara manual di kanvas desain atau memanfaatkan fitur *two-way* (menarik halaman `localhost` ke Figma Design untuk dipoles). Perlu dicatat fitur tulis kanvas penuh & Code Connect membutuhkan *Full/Dev seat* berbayar (`$16–$20/bln`).
- **Alternatif Solo Ringan:** `Paper.design` + Paper MCP (ekspor langsung HTML/CSS) atau `Unicorn Studio` MCP (khusus komposisi shader).

---

## 7. Ringkasan 4 Opsi Konsep Visual (Hasil `image-generator` + Audit `ui-critic`)

Keempat gambar konsep tersimpan di direktori artefak sesi (dan ditampilkan dalam carousel pada artefak `portfolio-research-dec-2026.md`):

1. **Opsi A — Tactile Hardware Workbench (`PASS`):** Gaya Teenage Engineering / Swiss Utility (`#F2F3F5` + `#0F766E`), panggung osiloskop 2D + dial frekuensi + switch mode (`YOLO26 INT8`, `ECU Signal`, `Web Audio`). *Catatan kode:* ganti strip tepi kiri switch dengan *sliding pill* `layoutId`.
2. **Opsi B — Dither Mono & Retro-Tech Editorial (`PASS Penuh`, rekomendasi #1 `ui-critic`):** Kertas putih (`#F6F6F2`) + tinta karbon (`#111214`) + biru kobalt (`#2563EB`), ilustrasi 1-bit *dithered* meja mikrokontroler/osiloskop + overlay bounding box CV + indeks proyek hairline.
3. **Opsi C — Playable Minimal 2D Sandbox (`PASS Bersyarat`, paling kental unsur game):** Peta stasiun vektor isometrik 2D ringan (`WASD` / klik) + toggle `Interactive / Index` di header. *Catatan kode:* hapus prefix `01`/`02` pada daftar proyek bawah dan adaptasi kontrol sentuh `>= 44px` di mobile.
4. **Opsi D — Editorial Fluid Craft & Live Micro-Demos (`PASS Bersyarat`):** Gaya Apple Fluid / Rauno Freiberg (`#F5F5F7` + `#0F766E`), tombol `Command K`, dan komparator langsung `FP32 vs INT8 CPU` via CSS `clip-path`. *Catatan kode:* hapus *floating pill* dari atas foto, hapus strip kiri daftar aktif, dan pakai metrik asli eksperimen `G:\skripsi`.


---

## 8. Pembaruan Riset V2: Tema Coding × Gaming × Tech & Navigasi Tanpa Navbar Atas

**Keputusan Terkunci Pengguna (2 Des 2026):**
- **Workflow:** Code-First + Visual Mockup Gate (tanpa plugin Figma).
- **Stack Fondasi:** **Astro 7 + Vite 8/Rolldown + Tailwind CSS v4** (+ pulau interaktif ringan).
- **Arah Tema:** Murni *simple, coding, gaming, tech, interactive* — **tidak** menjadikan Computer Vision atau Embedded/ESP32 sebagai tema visual (proyek-proyek tersebut hadir netral sebagai isi portofolio).
- **Syarat Layout:** Menghapus navbar horizontal standar di atas; menggantinya dengan pengalaman navigasi spasial/taktil yang unik namun tetap ramah pengguna di desktop maupun mobile (`390x844`).

### A. Pola Navigasi Non-Konvensional Terverifikasi (2025–2026)
1. **Contextual Morphing Bottom Dock** (Jonas Reymondin, Codrops Mar 2026; Ravi Klaassens `R-K '26`, Codrops Apr 2026): kapsul navigasi bawah tengah yang berubah fungsi sesuai konteks halaman dan mendukung navigasi keyboard penuh.
2. **Tiling Workspace + Neovim/Hyprland Bottom Statusline** (`Folio 2026`; Shubham Chaudhary Nov 2026): CSS Grid `1px` dengan fokus panel instan (`1..4`, `Ctrl+K`) + statusline bawah, berubah menjadi tab tunggal + bottom sheet di mobile.
3. **Endless 2D Spatial Canvas + Mini-Map Radar** (Juan Mora Romero '26, Codrops Okt 2026): papan 2D *pannable* tanpa WebGL/3D dengan radar mini-map pojok kanan bawah dan sakelar `Canvas / List`.
4. **Game Lobby / Tactile Fanned Card Deck** (Rare Everwild Spatial Nav; Retro Workshop Desk Okt 2026; *Balatro / Switch / Playdate*): kartu/kartrid taktil interaktif dengan fisika *spring* dan klik Web Audio sintetis.

### B. Ringkasan 4 Konsep Visual V2 & Peringkat Audit `ui-critic`
1. **Peringkat #1 — Konsep 4 (`Tactile Fanned Card Deck` + Contextual Bottom Dock):** Paling ikonik secara Awwwards, paling langsung dipahami rekruter maupun developer, dan paling ringan untuk 60 FPS (hanya `transform`/`opacity` pada 5 kartu; swipe stack di mobile).
2. **Peringkat #2 — Konsep 2 (`Minimal Tiling Workspace` — Hyprland × Neovim + Mini Lab):** Paling autentik untuk identitas coding + gaming, nol blur/shadow di desktop; di mobile memakai 1 panel fokus + drawer `Vaul`.
3. **Peringkat #3 — Konsep 3 (`Endless 2D Spatial Canvas + Mini-Map`):** Sangat kreatif dan bebas, tetapi butuh disiplin ketat (1 layer `translate3d`, tanpa shadow tebal/blur saat drag, dan default ke `List` di `< 768px`) agar tetap 60 FPS di ThinkPad T450 / Android murah.
4. **Peringkat #4 — Konsep 1 (`Minimal Console Deck`):** Mudah dipahami, namun masih terlalu dekat dengan pola `50/50 split` dan 5 kartu terpisah (*card soup*) jika tidak disederhanakan.
