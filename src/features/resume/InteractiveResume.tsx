import { useState } from 'react';
import { LazyMotion, m } from 'motion/react';
import { ArrowUpRight, Award, Download } from 'lucide-react';
import { loadMotionFeatures } from '@/lib/motion-features';
import { SafeNumberFlow as NumberFlow } from '@/components/ui/SafeNumberFlow';
import { soundEngine } from '@/features/audio/sound-engine';
import { openProjectWithTransition } from '@/lib/navigation';

type RoleLens = 'all' | 'fullstack' | 'systems' | 'ai';

const LENSES: { id: RoleLens; label: string }[] = [
  { id: 'all', label: 'Full Dossier' },
  { id: 'fullstack', label: 'Full-Stack Web' },
  { id: 'systems', label: 'Systems & Embedded' },
  { id: 'ai', label: 'AI & Data' },
];

const EXPERIENCE = [
  {
    id: 'bps',
    period: 'Jun – Jul 2026',
    role: 'Software Developer Intern (Kerja Praktik)',
    org: 'Badan Pusat Statistik (BPS) Kabupaten Tasikmalaya',
    tags: ['fullstack', 'ai'] as RoleLens[],
    points: [
      'Developed the BPS Kabupaten Tasikmalaya Publication Data Search System to accelerate discovery of regional statistical documents.',
      'Designed publication metadata indexing and responsive search workflows tailored for institutional staff.',
    ],
    slug: 'etl-bps-dashboard',
    slugTitle: 'BPS Analytics ETL',
  },
  {
    id: 'unsil-ra',
    period: 'Mar – Sep 2026',
    role: 'Computer Vision Research Assistant',
    org: 'Universitas Siliwangi · Informatics',
    tags: ['ai', 'systems'] as RoleLens[],
    points: [
      'Architected CPU-only real-time people counting combining YOLO26, OpenVINO NNCF INT8 (59.98 FPS without GPU), and ByteTrack / BoT-SORT / OC-SORT.',
      'Engineered Region-of-Interest virtual line crossing and ID State Memory to preserve track stability and suppress double-counting.',
    ],
    slug: 'yolo26-edge-vision',
    slugTitle: 'YOLO26 INT8 Edge Vision',
  },
] as const;

const SELECTED_PROJECTS = [
  {
    slug: 'mic-hp',
    title: 'Mic-HP',
    stack: 'Rust · WASAPI · RNNoise AI · Kotlin',
    summary: 'Ultra-low latency (~2–10 ms) Android-to-Windows 11 virtual studio mic over 12-byte binary USB ADB & Wi-Fi UDP with 5-stage Rust DSP.',
    tags: ['systems'] as RoleLens[],
  },
  {
    slug: 'capstone-multitech',
    title: 'Multitech Service Hub',
    stack: 'Next.js 15 · React 19 · Prisma 6 · PostgreSQL 18',
    summary: 'Production automotive ECU operations monolith separating anonymous queues, 2FA customer lookup, 9-stage BR-03 state machine, and A4 receipts.',
    tags: ['fullstack'] as RoleLens[],
  },
  {
    slug: 'cognipulse',
    title: 'CogniPulse',
    stack: 'Next.js 15 · React 19 · TypeScript · Tailwind v4',
    summary: '2nd Place National ICONFEST 2026 — 90-second 4-modality browser neuro-telemetry cognitive fatigue platform with highway braking kinematics.',
    tags: ['fullstack', 'ai'] as RoleLens[],
  },
  {
    slug: 'mydria',
    title: 'Mydria',
    stack: 'Python · PyTorch · ConvNeXt-V2 · ONNX · Grad-CAM++',
    summary: 'Clinical diabetic retinopathy screening prototype (QWK 0.9228 APTOS 2019) with leakage-free pHash auditing and Grad-CAM++ attention overlays.',
    tags: ['ai', 'fullstack'] as RoleLens[],
  },
  {
    slug: 'ecusniff',
    title: 'ECUSniff & Pattern-Gen',
    stack: 'ESP32 · FreeRTOS · C++ · SvelteKit',
    summary: 'Hardware CKP/CMP trigger-wheel signal simulator paired with a web visual pattern builder exporting ready-to-flash C++ PROGMEM arrays.',
    tags: ['systems', 'fullstack'] as RoleLens[],
  },
] as const;

const CERTIFICATIONS = [
  { title: 'Juara 2 Nasional Software Development — ICONFEST 2026 (UNSIL)', date: 'Oct 2026', tags: ['fullstack', 'ai'] as RoleLens[] },
  { title: 'Sertifikat Kerja Praktik — BPS Kabupaten Tasikmalaya', date: 'Jul 2026', tags: ['fullstack', 'ai'] as RoleLens[] },
  { title: 'Belajar Penerapan Data Science dengan Microsoft Fabric — Dicoding', date: 'Feb 2026', tags: ['ai'] as RoleLens[] },
  { title: 'Google Cloud Engineering Certificate', date: 'Nov 2025', tags: ['fullstack', 'systems'] as RoleLens[] },
  { title: 'MikroTik Certified Network Associate (MTCNA)', date: 'May 2025', tags: ['systems'] as RoleLens[] },
  { title: 'Red Hat Academy UNSIL Batch 2', date: 'Feb 2025', tags: ['systems'] as RoleLens[] },
] as const;

const SKILL_GROUPS = [
  { label: 'Web & UI', items: ['TypeScript', 'React 19', 'Next.js 15', 'Astro 7', 'Svelte', 'Tailwind v4', 'Laravel', 'FastAPI'], tags: ['fullstack'] as RoleLens[] },
  { label: 'Systems & Embedded', items: ['Rust', 'WASAPI', 'C++', 'ESP32 / FreeRTOS', 'Kotlin', 'Linux', 'Docker', 'Git'], tags: ['systems'] as RoleLens[] },
  { label: 'AI & Data', items: ['Python', 'PyTorch', 'YOLO26', 'OpenVINO INT8', 'ONNX Runtime', 'PostgreSQL', 'Prisma', 'Supabase'], tags: ['ai'] as RoleLens[] },
] as const;

export function InteractiveResume() {
  const [lens, setLens] = useState<RoleLens>('all');

  const isMatch = (tags: readonly RoleLens[]) => lens === 'all' || tags.includes(lens);

  return (
    <LazyMotion features={loadMotionFeatures} strict>
      <div className="space-y-12">
        {/* Masthead + Direct PDF Download & Print Controls */}
        <header className="space-y-6 border-b border-[var(--border-hairline)] pb-8">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div className="space-y-2">
              <div className="font-mono-tech text-[12px] tracking-[0.08em] uppercase text-[var(--accent-bright)]">
                CURRICULUM VITAE · DEC 2026
              </div>
              <h1 className="hero-display text-[var(--fg-primary)]">Febnawan Fatur Rochman</h1>
              <p className="body-copy text-[var(--fg-secondary)]">
                Informatics Undergraduate (UNSIL · GPA 3.81/4.00) building fast full-stack web apps, low-latency Rust &amp; ESP32 systems, and CPU-only Edge AI.
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <a
                href="/cv-febnawan.pdf"
                download="CV-Febnawan-Fatur-Rochman.pdf"
                onClick={() => soundEngine.playLockIn()}
                className="btn-tactile inline-flex h-10 items-center gap-2 rounded-full px-5 meta-sm font-medium"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }}
              >
                <Download size={15} />
                <span>Download ATS PDF</span>
              </a>
            </div>
          </div>

          {/* Interactive Role Lens Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 print:hidden">
            <div
              role="tablist"
              aria-label="Highlight resume by role focus"
              className="inline-flex flex-wrap items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1"
            >
              {LENSES.map((item, idx) => {
                const active = lens === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setLens(item.id);
                      soundEngine.playHoverTick(idx);
                    }}
                    className={`relative rounded-full px-3.5 py-1.5 meta-sm font-medium transition-colors ${
                      active
                        ? 'text-[var(--accent-fg)]'
                        : 'text-[var(--fg-secondary)] hover:text-[var(--fg-primary)]'
                    }`}
                  >
                    {active && (
                      <m.span
                        layoutId="resume-lens-pill"
                        transition={{ type: 'spring', bounce: 0, duration: 0.26 }}
                        className="absolute inset-0 rounded-full bg-[var(--accent)]"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </div>

            <span className="font-mono-tech text-[11px] text-[var(--fg-muted)]">
              Compiled with XeLaTeX · 1-page ATS standard
            </span>
          </div>
        </header>

        {/* Verified Proof Strip */}
        <section
          aria-label="Key verified credentials"
          className="grid grid-cols-2 gap-6 border-b border-[var(--border-hairline)] pb-8 sm:grid-cols-4"
        >
          <div>
            <div className="font-mono-tech text-[26px] font-semibold tracking-[-0.03em] tabular-nums text-[var(--fg-primary)]">
              <NumberFlow value={3.81} format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }} />
              <span className="ml-1 text-[13px] font-normal text-[var(--fg-muted)]">/ 4.00</span>
            </div>
            <div className="mt-1 meta-sm text-[var(--fg-muted)]">UNSIL Informatics GPA</div>
          </div>

          <div>
            <div className="font-mono-tech text-[26px] font-semibold tracking-[-0.03em] text-[var(--accent-bright)]">
              2nd Place
            </div>
            <div className="mt-1 meta-sm text-[var(--fg-muted)]">National ICONFEST 2026</div>
          </div>

          <div>
            <div className="font-mono-tech text-[26px] font-semibold tracking-[-0.03em] tabular-nums text-[var(--fg-primary)]">
              <NumberFlow value={59.98} format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }} />
              <span className="ml-1 text-[13px] font-normal text-[var(--accent-bright)]">FPS</span>
            </div>
            <div className="mt-1 meta-sm text-[var(--fg-muted)]">YOLO26 INT8 CPU-Only</div>
          </div>

          <div>
            <div className="font-mono-tech text-[26px] font-semibold tracking-[-0.03em] tabular-nums text-[var(--fg-primary)]">
              <NumberFlow value={6} />
            </div>
            <div className="mt-1 meta-sm text-[var(--fg-muted)]">Honors &amp; Certifications</div>
          </div>
        </section>

        {/* Award Callout Strip (ICONFEST 2026 — verified certificate 3155/UN.58.13/KM.04.01/2026) */}
        <section
          aria-label="Awards and honors"
          className="flex flex-col justify-between gap-4 border-l-2 border-[var(--accent-bright)] bg-[var(--bg-surface)]/45 px-5 py-4 sm:flex-row sm:items-center"
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[var(--accent-bright)]">
              <Award size={14} />
              <span>National Honor · Oct 2026 · No. 3155/UN.58.13/KM.04.01/2026</span>
            </div>
            <div className="text-[18px] font-semibold tracking-[-0.02em] text-[var(--fg-primary)]">
              2nd Place National Software Development — ICONFEST 2026
            </div>
            <p className="meta-sm text-[var(--fg-secondary)]">
              Team When Yah · Built CogniPulse, a 90-second browser neuro-telemetry platform for cognitive fatigue assessment.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openProjectWithTransition('cognipulse', 'CogniPulse', '#06B6D4', 'signal')}
            className="btn-tactile inline-flex h-9 w-fit shrink-0 items-center gap-1.5 rounded-full border border-[var(--border-strong)] px-4 meta-sm font-medium text-[var(--fg-primary)] hover:border-[var(--accent)] hover:text-[var(--accent-bright)] print:hidden"
          >
            <span>Inspect CogniPulse</span>
            <ArrowUpRight size={14} />
          </button>
        </section>

        {/* Experience */}
        <section aria-label="Experience" className="space-y-4">
          <h2 className="font-mono-tech text-[12px] uppercase tracking-[0.1em] text-[var(--fg-muted)]">
            Experience
          </h2>
          <div className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
            {EXPERIENCE.map((exp) => {
              const matched = isMatch(exp.tags);
              return (
                <div
                  key={exp.id}
                  className="grid grid-cols-1 gap-4 py-6 transition-opacity duration-200 md:grid-cols-12"
                  style={{ opacity: matched ? 1 : 0.34 }}
                >
                  <div className="font-mono-tech text-[12px] tabular-nums text-[var(--fg-muted)] md:col-span-3">
                    {exp.period}
                  </div>
                  <div className="space-y-2.5 md:col-span-9">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <h3 className="text-[18px] font-semibold tracking-[-0.02em] text-[var(--fg-primary)]">
                          {exp.role}
                        </h3>
                        <div className="meta-sm text-[var(--accent-bright)]">{exp.org}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => openProjectWithTransition(exp.slug, exp.slugTitle)}
                        className="btn-tactile inline-flex items-center gap-1 font-mono-tech text-[11px] text-[var(--fg-secondary)] hover:text-[var(--accent-bright)] print:hidden"
                      >
                        <span>{exp.slugTitle}</span>
                        <ArrowUpRight size={12} />
                      </button>
                    </div>
                    <ul className="space-y-1.5">
                      {exp.points.map((pt) => (
                        <li key={pt} className="flex items-start gap-2.5 meta-sm text-[var(--fg-secondary)]">
                          <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--accent-bright)]" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Selected Technical Work */}
        <section aria-label="Selected technical projects" className="space-y-4">
          <h2 className="font-mono-tech text-[12px] uppercase tracking-[0.1em] text-[var(--fg-muted)]">
            Selected Technical Architecture
          </h2>
          <div className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
            {SELECTED_PROJECTS.map((proj) => {
              const matched = isMatch(proj.tags);
              return (
                <a
                  key={proj.slug}
                  href={`/work/${proj.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    openProjectWithTransition(proj.slug, proj.title);
                  }}
                  className="group grid grid-cols-1 gap-2 py-5 transition-opacity duration-200 md:grid-cols-12 md:items-baseline"
                  style={{ opacity: matched ? 1 : 0.34 }}
                >
                  <div className="flex items-center gap-2 md:col-span-4">
                    <span className="text-[17px] font-semibold tracking-[-0.02em] text-[var(--fg-primary)] group-hover:text-[var(--accent-bright)]">
                      {proj.title}
                    </span>
                    <ArrowUpRight
                      size={14}
                      className="text-[var(--fg-muted)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent-bright)]"
                    />
                  </div>
                  <div className="space-y-1 md:col-span-8">
                    <div className="font-mono-tech text-[11px] text-[var(--accent-bright)]">
                      {proj.stack}
                    </div>
                    <p className="meta-sm text-[var(--fg-secondary)]">{proj.summary}</p>
                  </div>
                </a>
              );
            })}
          </div>
        </section>

        {/* Education + Certifications + Stack */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <section aria-label="Education and certifications" className="space-y-6 lg:col-span-7">
            <div className="space-y-2 border-b border-[var(--border-hairline)] pb-5">
              <h2 className="font-mono-tech text-[12px] uppercase tracking-[0.1em] text-[var(--fg-muted)]">
                Education
              </h2>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="text-[18px] font-semibold text-[var(--fg-primary)]">
                  Universitas Siliwangi
                </div>
                <span className="font-mono-tech text-[12px] tabular-nums text-[var(--fg-muted)]">
                  2023 – 2027 (Expected)
                </span>
              </div>
              <div className="meta-sm text-[var(--fg-secondary)]">
                B.S. Informatics · GPA 3.81 / 4.00 · Tasikmalaya, Indonesia
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="font-mono-tech text-[12px] uppercase tracking-[0.1em] text-[var(--fg-muted)]">
                Certifications
              </h2>
              <ul className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
                {CERTIFICATIONS.map((cert) => {
                  const matched = isMatch(cert.tags);
                  return (
                    <li
                      key={cert.title}
                      className="flex items-baseline justify-between gap-4 py-3 transition-opacity duration-200"
                      style={{ opacity: matched ? 1 : 0.34 }}
                    >
                      <span className="meta-sm text-[var(--fg-primary)]">{cert.title}</span>
                      <span className="shrink-0 font-mono-tech text-[11px] tabular-nums text-[var(--fg-muted)]">
                        {cert.date}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>

          <section aria-label="Technical stack" className="space-y-4 lg:col-span-5">
            <h2 className="font-mono-tech text-[12px] uppercase tracking-[0.1em] text-[var(--fg-muted)]">
              Technical Matrix
            </h2>
            <div className="space-y-5 border-t border-[var(--border-hairline)] pt-4">
              {SKILL_GROUPS.map((group) => {
                const matched = isMatch(group.tags);
                return (
                  <div
                    key={group.label}
                    className="space-y-2 transition-opacity duration-200"
                    style={{ opacity: matched ? 1 : 0.34 }}
                  >
                    <div className="font-mono-tech text-[11px] text-[var(--accent-bright)]">
                      {group.label}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {group.items.map((item) => (
                        <span
                          key={item}
                          className="rounded-full border border-[var(--border-hairline)] px-2.5 py-1 font-mono-tech text-[11px] text-[var(--fg-secondary)]"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </LazyMotion>
  );
}
