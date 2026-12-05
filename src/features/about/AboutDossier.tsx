import { useEffect, useState } from 'react';
import { AnimatePresence, LazyMotion, MotionConfig, m } from 'motion/react';
import { ArrowUpRight, Download, FileText } from 'lucide-react';
import { loadMotionFeatures } from '@/lib/motion-features';
import { ScrambleText } from '@/components/ui/ScrambleText';
import { SafeNumberFlow as NumberFlow } from '@/components/ui/SafeNumberFlow';
import { soundEngine } from '@/features/audio/sound-engine';
import { navigateDirectionalWipe, openProjectWithTransition } from '@/lib/navigation';

type TokenKey = 'name' | 'interfaces' | 'audio' | 'vision' | 'gaming';

const STATEMENT_REVEALS: Record<
  TokenKey,
  { tag: string; detail: string; slug?: string; slugTitle?: string }
> = {
  name: {
    tag: 'IDENTITY',
    detail: 'Final-year Informatics student at Universitas Siliwangi, Tasikmalaya (UTC+7). Alias: Aqua / feb027.',
  },
  interfaces: {
    tag: 'WEB CRAFT',
    detail: 'Astro 7, React 19, TypeScript, Tailwind v4, and compositor-only 60fps motion tested on a ThinkPad T450.',
    slug: 'capstone-multitech',
    slugTitle: 'Multitech Service Hub',
  },
  audio: {
    tag: 'SYSTEMS & RUST',
    detail: 'Mic-HP: ultra-low latency (~2 to 10ms) Android-to-Windows 11 virtual mic with Rust WASAPI & RNNoise.',
    slug: 'mic-hp',
    slugTitle: 'Mic-HP',
  },
  vision: {
    tag: 'CPU EDGE AI',
    detail: 'Thesis: INT8 quantization of YOLO26 on CPU-only OpenVINO reaching 59.98 FPS without a discrete GPU.',
    slug: 'yolo26-edge-vision',
    slugTitle: 'YOLO26 INT8 Edge Vision',
  },
  gaming: {
    tag: 'OFF-CLOCK',
    detail: 'Counter-Strike 2, Valorant, Destiny 2, and 6-digit osu!standard (Feb07).',
    slug: 'wwm-autobard',
    slugTitle: 'WWM AutoBard',
  },
};

const CRAFT_CHAPTERS = [
  {
    id: '2023',
    year: 2023,
    label: 'Foundations',
    headline: 'Started Informatics at UNSIL and built interactive web algorithms from scratch.',
    statValue: 100,
    statSuffix: '+',
    statLabel: 'Interactive algorithm modules',
    slug: 'rosetta-hub',
    slugTitle: 'Rosetta Code Hub',
  },
  {
    id: '2025',
    year: 2025,
    label: 'Automotive & Systems',
    headline: 'Bridged ESP32 FreeRTOS ECU signal benches with full-stack workshop software for CV Multitech.',
    statValue: 19,
    statSuffix: '',
    statLabel: 'Public repositories shipped',
    slug: 'capstone-multitech',
    slugTitle: 'Multitech Service Hub',
  },
  {
    id: '2026-ai',
    year: 2026,
    label: 'CPU Edge AI',
    headline: 'Benchmarking INT8 quantized YOLO26 tracking stability strictly on CPU without a discrete GPU.',
    statValue: 59.98,
    statDecimals: 2,
    statSuffix: ' FPS',
    statLabel: 'YOLO26n INT8 on Intel CPU',
    slug: 'yolo26-edge-vision',
    slugTitle: 'YOLO26 INT8 Edge Vision',
  },
  {
    id: 'now',
    year: 2026,
    label: 'Low-Latency Craft',
    headline: 'Shipping Rust WASAPI audio routing and tactile 60fps interfaces built to feel effortless on modest hardware.',
    statValue: 60,
    statSuffix: ' FPS',
    statLabel: 'ThinkPad T450 motion budget',
    slug: 'mic-hp',
    slugTitle: 'Mic-HP',
  },
] as const;

const STACK_TAGS = [
  { id: 'all', label: 'All' },
  { id: 'TypeScript', label: 'TypeScript' },
  { id: 'React', label: 'React 19' },
  { id: 'Next.js', label: 'Next.js' },
  { id: 'Rust', label: 'Rust' },
  { id: 'Python', label: 'Python' },
  { id: 'OpenVINO', label: 'OpenVINO' },
  { id: 'ESP32', label: 'ESP32 / C++' },
] as const;

const PROJECT_NODES = [
  { slug: 'mic-hp', title: 'Mic-HP', tags: ['Rust'] },
  { slug: 'capstone-multitech', title: 'Multitech Hub', tags: ['TypeScript', 'React', 'Next.js'] },
  { slug: 'cognipulse', title: 'CogniPulse', tags: ['TypeScript', 'React', 'Next.js'] },
  { slug: 'mydria', title: 'Mydria', tags: ['TypeScript', 'Python', 'OpenVINO'] },
  { slug: 'yolo26-edge-vision', title: 'YOLO26 INT8', tags: ['Python', 'OpenVINO'] },
  { slug: 'wwm-autobard', title: 'WWM AutoBard', tags: ['TypeScript', 'React'] },
  { slug: 'rosetta-hub', title: 'Rosetta Hub', tags: ['TypeScript', 'React'] },
  { slug: 'melon-ai', title: 'MelonAI', tags: ['TypeScript', 'Next.js'] },
  { slug: 'aquarius', title: 'Aquarius IoT', tags: ['React', 'ESP32'] },
  { slug: 'gudang-diagram', title: 'Gudang Diagram', tags: ['TypeScript', 'Python'] },
  { slug: 'ecusniff', title: 'ECUSniff', tags: ['ESP32'] },
  { slug: 'hybridfs', title: 'HybridFS', tags: ['Python'] },
] as const;

export function AboutDossier() {
  const [activeToken, setActiveToken] = useState<TokenKey>('name');
  const [chapterIdx, setChapterIdx] = useState(3);
  const [activeTag, setActiveTag] = useState<string>('all');
  const [wibClock, setWibClock] = useState('--:--:-- WIB');

  useEffect(() => {
    const syncClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Jakarta',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }).format(new Date());
        setWibClock(`${formatted} WIB`);
      } catch {
        setWibClock('UTC+7');
      }
    };
    syncClock();
    const id = window.setInterval(syncClock, 1000);
    return () => window.clearInterval(id);
  }, []);

  const reveal = STATEMENT_REVEALS[activeToken];
  const chapter = CRAFT_CHAPTERS[chapterIdx];
  const progressRatio = (chapterIdx + 1) / CRAFT_CHAPTERS.length;

  const tokenProps = (key: TokenKey, idx: number) => {
    const selected = activeToken === key;
    return {
      type: 'button' as const,
      onMouseEnter: () => {
        if (activeToken !== key) {
          setActiveToken(key);
          soundEngine.playHoverTick(idx);
        }
      },
      onClick: () => {
        setActiveToken(key);
        soundEngine.playSwitch(true);
      },
      className: `inline cursor-pointer border-b-2 text-left transition-colors duration-150 ${
        selected
          ? 'border-[var(--accent-bright)] text-[var(--accent-bright)]'
          : 'border-[var(--border-strong)] text-[var(--fg-primary)] hover:border-[var(--accent)] hover:text-[var(--accent-bright)]'
      }`,
    };
  };

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={loadMotionFeatures} strict>
      <div className="space-y-14">
        {/* 1. Kinetic Typographic Interactive Statement */}
        <header className="space-y-7 border-b border-[var(--border-hairline)] pb-10">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[12px] text-[var(--fg-muted)]">
            <span className="text-[var(--accent-bright)]">
              <ScrambleText text="AQUA · TASIKMALAYA, ID" trigger="hover" />
            </span>
            <div className="flex items-center gap-4">
              <a
                href="/resume"
                onClick={(e) => {
                  e.preventDefault();
                  navigateDirectionalWipe('/resume', 'Resume', 'next', 'DOSSIER');
                }}
                className="inline-flex items-center gap-1 text-[var(--fg-primary)] transition-colors hover:text-[var(--accent-bright)]"
              >
                <FileText size={12} />
                <span>Resume</span>
              </a>
              <a
                href="/cv-febnawan.pdf"
                download="CV-Febnawan-Fatur-Rochman.pdf"
                onClick={() => soundEngine.playLockIn()}
                className="inline-flex items-center gap-1 text-[var(--fg-secondary)] transition-colors hover:text-[var(--accent-bright)]"
              >
                <Download size={12} />
                <span>CV PDF</span>
              </a>
              <span className="hidden tabular-nums sm:inline">{wibClock}</span>
            </div>
          </div>

          <h1 className="text-[clamp(1.85rem,4vw,3.15rem)] font-semibold leading-[1.18] tracking-[-0.035em] text-[var(--fg-secondary)]">
            I&apos;m <button {...tokenProps('name', 0)}>Febnawan</button> building{' '}
            <button {...tokenProps('interfaces', 1)}>fast interfaces</button>,{' '}
            <button {...tokenProps('audio', 2)}>Rust audio tools</button>, and{' '}
            <button {...tokenProps('vision', 3)}>CPU edge vision</button> between{' '}
            <button {...tokenProps('gaming', 4)}>FPS &amp; osu!</button> runs.
          </h1>

          {/* Live Wrapping Signal Readout — zero nowrap overflow */}
          <div className="flex flex-col justify-between gap-4 border-l-2 border-[var(--accent)] pl-4 md:flex-row md:items-center md:gap-8">
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="font-mono-tech text-[11px] font-semibold tracking-[0.12em] uppercase text-[var(--accent-bright)]">
                {reveal.tag}
              </div>
              <AnimatePresence mode="wait" initial={false}>
                <m.p
                  key={activeToken}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16, ease: 'easeOut' }}
                  className="body-copy break-words text-[var(--fg-primary)]"
                >
                  {reveal.detail}
                </m.p>
              </AnimatePresence>
            </div>

            {reveal.slug && reveal.slugTitle && (
              <button
                type="button"
                onClick={() => openProjectWithTransition(reveal.slug!, reveal.slugTitle!)}
                className="btn-tactile inline-flex h-10 w-fit shrink-0 items-center gap-1.5 rounded-full border border-[var(--border-strong)] px-4 meta-sm font-medium text-[var(--fg-primary)] hover:border-[var(--accent)] hover:text-[var(--accent-bright)]"
              >
                <span>Open {reveal.slugTitle}</span>
                <ArrowUpRight size={14} />
              </button>
            )}
          </div>
        </header>

        {/* 2. Interactive Craft Trajectory Scrubber */}
        <section aria-label="Engineering trajectory" className="space-y-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="page-heading text-[var(--fg-primary)]">Trajectory</h2>
            <span className="font-mono-tech text-[12px] text-[var(--fg-muted)]">
              Scrub milestones to trace the work
            </span>
          </div>

          {/* Interactive Hairline Progress Rail */}
          <div className="space-y-4">
            <div className="relative h-[2px] w-full bg-[var(--border-hairline)]">
              <m.div
                className="absolute inset-y-0 left-0 w-full origin-left bg-[var(--accent-bright)]"
                animate={{ scaleX: progressRatio }}
                transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              />
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {CRAFT_CHAPTERS.map((ch, idx) => {
                const active = idx === chapterIdx;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onMouseEnter={() => {
                      if (chapterIdx !== idx) {
                        setChapterIdx(idx);
                        soundEngine.playHoverTick(idx);
                      }
                    }}
                    onClick={() => {
                      setChapterIdx(idx);
                      soundEngine.playSwitch(true);
                    }}
                    className="group flex flex-col items-start py-2 text-left transition-colors"
                  >
                    <span
                      className={`font-mono-tech text-[11px] tabular-nums transition-colors ${
                        active ? 'text-[var(--accent-bright)]' : 'text-[var(--fg-muted)]'
                      }`}
                    >
                      0{idx + 1} · {ch.year}
                    </span>
                    <span
                      className={`mt-0.5 text-[15px] font-medium tracking-[-0.015em] transition-colors ${
                        active
                          ? 'text-[var(--fg-primary)]'
                          : 'text-[var(--fg-secondary)] group-hover:text-[var(--fg-primary)]'
                      }`}
                    >
                      {ch.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Open Morphing Milestone Stage — strict min-w-0 & clean grid separation */}
          <div className="grid grid-cols-1 gap-6 border-y border-[var(--border-hairline)] py-6 lg:grid-cols-12 lg:items-center lg:gap-8">
            <div className="min-w-0 space-y-3 lg:col-span-8 lg:pr-4">
              <AnimatePresence mode="wait" initial={false}>
                <m.p
                  key={chapter.id}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.16, ease: 'easeOut' }}
                  className="break-words text-[clamp(1.1rem,2vw,1.35rem)] font-medium leading-snug tracking-[-0.02em] text-[var(--fg-primary)]"
                >
                  {chapter.headline}
                </m.p>
              </AnimatePresence>
              <button
                type="button"
                onClick={() => openProjectWithTransition(chapter.slug, chapter.slugTitle)}
                className="btn-tactile inline-flex items-center gap-1.5 font-mono-tech text-[12px] text-[var(--accent-bright)] hover:underline"
              >
                <span>Inspect {chapter.slugTitle}</span>
                <ArrowUpRight size={13} />
              </button>
            </div>

            <div className="min-w-0 border-t border-[var(--border-hairline)] pt-4 lg:col-span-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-7">
              <div className="font-mono-tech text-[clamp(1.85rem,3vw,2.45rem)] font-semibold tracking-[-0.03em] tabular-nums text-[var(--fg-primary)]">
                <NumberFlow
                  value={chapter.statValue}
                  format={
                    'statDecimals' in chapter && chapter.statDecimals
                      ? {
                          minimumFractionDigits: chapter.statDecimals,
                          maximumFractionDigits: chapter.statDecimals,
                        }
                      : undefined
                  }
                />
                {chapter.statSuffix && (
                  <span className="ml-1 text-[16px] font-medium text-[var(--accent-bright)]">
                    {chapter.statSuffix}
                  </span>
                )}
              </div>
              <div className="mt-1 meta-sm text-[var(--fg-muted)]">{chapter.statLabel}</div>
            </div>
          </div>
        </section>

        {/* 3. Interactive Stack -> Project Magnet Strip */}
        <section aria-label="Stack to shipped projects" className="space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="page-heading text-[var(--fg-primary)]">Stack to shipped work</h2>
            <span className="font-mono-tech text-[12px] text-[var(--fg-muted)]">
              Hover a tool to highlight matching case studies
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {STACK_TAGS.map((tag, idx) => {
              const active = activeTag === tag.id;
              return (
                <button
                  key={tag.id}
                  type="button"
                  onMouseEnter={() => {
                    if (activeTag !== tag.id) {
                      setActiveTag(tag.id);
                      soundEngine.playHoverTick(idx % 5);
                    }
                  }}
                  onClick={() => {
                    setActiveTag(tag.id);
                    soundEngine.playSwitch(true);
                  }}
                  className="btn-tactile h-9 rounded-full border px-3.5 meta-sm font-medium"
                  style={{
                    borderColor: active ? 'var(--accent)' : 'var(--border-hairline)',
                    backgroundColor: active ? 'var(--accent)' : 'transparent',
                    color: active ? 'var(--accent-fg)' : 'var(--fg-secondary)',
                  }}
                >
                  {tag.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-2.5 pt-1">
            {PROJECT_NODES.map((proj) => {
              const matches =
                activeTag === 'all' || (proj.tags as readonly string[]).includes(activeTag);
              return (
                <a
                  key={proj.slug}
                  href={`/work/${proj.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    openProjectWithTransition(proj.slug, proj.title);
                  }}
                  className="btn-tactile inline-flex h-10 items-center gap-1.5 rounded-full border px-4 meta-sm font-medium transition-[transform,opacity,border-color,color] duration-200"
                  style={{
                    borderColor: matches ? 'var(--border-strong)' : 'var(--border-hairline)',
                    color: matches ? 'var(--fg-primary)' : 'var(--fg-muted)',
                    opacity: matches ? 1 : 0.32,
                    transform: matches ? 'scale(1)' : 'scale(0.96)',
                  }}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{
                      backgroundColor: matches ? 'var(--accent-bright)' : 'var(--fg-muted)',
                    }}
                  />
                  <span>{proj.title}</span>
                  <ArrowUpRight size={13} />
                </a>
              );
            })}
          </div>
        </section>
      </div>
      </LazyMotion>
    </MotionConfig>
  );
}
