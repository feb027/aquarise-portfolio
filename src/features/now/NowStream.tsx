import { useEffect, useState } from 'react';
import { LazyMotion, m, AnimatePresence } from 'motion/react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { loadMotionFeatures } from '@/lib/motion-features';
import { ScrambleText } from '@/components/ui/ScrambleText';
import { soundEngine } from '@/features/audio/sound-engine';
import { navigateDirectionalWipe } from '@/lib/navigation';

export interface NoteRowItem {
  slug: string;
  title: string;
  topic: string;
  summary: string;
  dateLabel: string;
}

interface NowStreamProps {
  updated: string;
  notes: NoteRowItem[];
}

type ViewFilter = 'all' | 'workbench' | 'notes';

const FOCUS_TRACKS = [
  {
    id: 'thesis',
    stamp: 'W48 · ACTIVE',
    phase: 'Benchmarking',
    title: 'Undergraduate thesis on CPU-only YOLO26 INT8 quantization',
    detail:
      'Evaluating how NNCF PTQ INT8 affects detection precision, ByteTrack / BoT-SORT / OC-SORT tracking stability, and people counting error across Intel desktop and ThinkPad T450 CPUs without a discrete GPU.',
    receipt: '102 / 104 CPU runs logged',
  },
  {
    id: 'portfolio',
    stamp: 'W48 · SHIPPING',
    phase: 'Polishing',
    title: 'Crafting febnawanfr.my.id as a low-end 60fps Astro 7 experience',
    detail:
      'Refining the 5-portal symmetric card hand, per-project interactive worlds, custom 1.5px SVG transitions, and full-viewport Lab physics sandbox.',
    receipt: '19 public repos showcased',
  },
  {
    id: 'systems',
    stamp: 'W47 · ITERATING',
    phase: 'Shipping',
    title: 'Low-latency Rust audio & embedded utilities',
    detail:
      'Iterating on Mic-HP (WASAPI + RNNoise virtual mic) and ESP32 automotive signal benches engineered for zero background overhead.',
    receipt: '~2 to 10ms audio path',
  },
] as const;

export function NowStream({ updated, notes }: NowStreamProps) {
  const [expandedId, setExpandedId] = useState<string>(FOCUS_TRACKS[0].id);
  const [filter, setFilter] = useState<ViewFilter>('all');
  const [hoveredNote, setHoveredNote] = useState<string | null>(null);
  const [wibTime, setWibTime] = useState('--:-- WIB');
  const [scrollPct, setScrollPct] = useState(0.25);

  useEffect(() => {
    const sync = () => {
      try {
        const t = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Jakarta',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).format(new Date());
        setWibTime(`${t} WIB`);
      } catch {
        setWibTime('UTC+7');
      }
    };
    sync();
    const id = window.setInterval(sync, 15000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0.22, window.scrollY / max + 0.22));
      setScrollPct(ratio);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const showWorkbench = filter === 'all' || filter === 'workbench';
  const showNotes = filter === 'all' || filter === 'notes';

  return (
    <LazyMotion features={loadMotionFeatures} strict>
      <div className="space-y-12">
        {/* Open Editorial Header + Filter Pill */}
        <header className="space-y-6 border-b border-[var(--border-hairline)] pb-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-2">
              <h1 className="hero-display text-[var(--fg-primary)]">Now & Notes</h1>
              <p className="body-copy text-[var(--fg-secondary)]">
                Live workbench log as of {updated} and short engineering write-ups.
              </p>
            </div>
            <div className="font-mono-tech meta-sm tabular-nums text-[var(--accent-bright)]">
              {wibTime} · Tasikmalaya
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Filter Now & Notes stream"
            className="inline-flex w-fit items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1"
          >
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'workbench', label: 'Workbench' },
                { id: 'notes', label: `Notes (${notes.length})` },
              ] as const
            ).map((tab, idx) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setFilter(tab.id);
                    soundEngine.playHoverTick(idx);
                  }}
                  className={`relative rounded-full px-4 py-1.5 meta-sm font-medium transition-colors ${
                    active
                      ? 'text-[var(--accent-fg)]'
                      : 'text-[var(--fg-secondary)] hover:text-[var(--fg-primary)]'
                  }`}
                >
                  {active && (
                    <m.span
                      layoutId="now-filter-pill"
                      transition={{ type: 'spring', bounce: 0, duration: 0.26 }}
                      className="absolute inset-0 rounded-full bg-[var(--accent)]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </header>

        {/* Scroll-Filling Hairline Changelog Timeline */}
        {showWorkbench && (
          <section aria-label="Current focus tracks" className="space-y-5">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="page-heading text-[var(--fg-primary)]">On the workbench</h2>
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[var(--fg-muted)]">
                Tap any track to expand
              </span>
            </div>

            <div className="relative pl-6 sm:pl-8">
              {/* Hairline vertical spine + live scroll-filling Deep Light Blue bar */}
              <div className="pointer-events-none absolute top-2 bottom-2 left-1.5 w-px bg-[var(--border-hairline)]">
                <m.div
                  className="h-full w-full origin-top bg-[var(--accent-bright)]"
                  animate={{ scaleY: scrollPct }}
                  transition={{ type: 'spring', stiffness: 220, damping: 28 }}
                />
              </div>

              <div className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
                {FOCUS_TRACKS.map((track, idx) => {
                  const isOpen = expandedId === track.id;
                  return (
                    <div key={track.id} className="relative py-5">
                      {/* Spine node dot */}
                      <span
                        className="pointer-events-none absolute top-7 -left-[22px] h-2.5 w-2.5 rounded-full border transition-colors sm:-left-[30px]"
                        style={{
                          borderColor: isOpen ? 'var(--accent-bright)' : 'var(--border-strong)',
                          backgroundColor: isOpen ? 'var(--accent-bright)' : 'var(--bg-canvas)',
                        }}
                        aria-hidden="true"
                      />

                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => {
                          setExpandedId(isOpen ? '' : track.id);
                          soundEngine.playHoverTick(idx);
                        }}
                        className="group flex w-full items-start justify-between gap-4 text-left"
                      >
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[11px] tracking-[0.08em] uppercase">
                            <span className="text-[var(--accent-bright)]">{track.phase}</span>
                            <span className="text-[var(--fg-muted)]">·</span>
                            <span className="text-[var(--fg-muted)]">{track.stamp}</span>
                          </div>
                          <div className="text-[18px] font-semibold tracking-[-0.02em] text-[var(--fg-primary)] transition-colors duration-150 group-hover:text-[var(--accent-bright)]">
                            {track.title}
                          </div>
                        </div>

                        <ChevronDown
                          size={18}
                          className={`mt-2 shrink-0 text-[var(--fg-muted)] transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-[var(--accent-bright)]' : ''
                          }`}
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <m.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ type: 'spring', bounce: 0, duration: 0.28 }}
                            className="overflow-hidden"
                          >
                            <div className="mt-3 space-y-2.5">
                              <p className="max-w-[65ch] body-copy text-[var(--fg-secondary)]">
                                {track.detail}
                              </p>
                              <div className="font-mono-tech text-[11px] text-[var(--fg-muted)]">
                                Receipt: <span className="text-[var(--fg-primary)]">{track.receipt}</span>
                              </div>
                            </div>
                          </m.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* Interstitial Real Activity Divider (only in 'all' view) */}
        {filter === 'all' && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-y border-[var(--border-hairline)] py-3 font-mono-tech text-[11px] tabular-nums text-[var(--fg-muted)]">
            <span>SIGNAL · 19 public GitHub repos</span>
            <span>THESIS · 102 / 104 CPU benchmark runs</span>
            <span>AUDIO · 0 KB external MP3s</span>
          </div>
        )}

        {/* Editorial Short Notes Index */}
        {showNotes && (
          <section aria-label="Short engineering notes" className="space-y-4">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="page-heading text-[var(--fg-primary)]">Short notes</h2>
              <span className="font-mono-tech text-[12px] text-[var(--fg-muted)]">
                {notes.length} interactive essays
              </span>
            </div>

            <div className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
              {notes.map((note, idx) => {
                const isHover = hoveredNote === note.slug;
                return (
                  <a
                    key={note.slug}
                    href={`/notes/${note.slug}`}
                    onMouseEnter={() => {
                      setHoveredNote(note.slug);
                      soundEngine.playHoverTick(idx);
                    }}
                    onMouseLeave={() => setHoveredNote(null)}
                    onClick={(e) => {
                      e.preventDefault();
                      navigateDirectionalWipe(`/notes/${note.slug}`, note.title, 'next', 'READING NOTE');
                    }}
                    className="group relative flex flex-col justify-between gap-3 py-6 sm:flex-row sm:items-center"
                  >
                    {isHover && (
                      <m.span
                        layoutId="note-hover-rail"
                        transition={{ type: 'spring', bounce: 0, duration: 0.25 }}
                        className="pointer-events-none absolute inset-y-2 -left-3 hidden w-[2px] bg-[var(--accent-bright)] sm:block"
                      />
                    )}
                    <div className="space-y-1.5 transition-transform duration-200 group-hover:translate-x-2">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono-tech text-[11px] tabular-nums text-[var(--fg-muted)]">
                          0{idx + 1}
                        </span>
                        <span className="text-[20px] font-semibold tracking-[-0.025em] text-[var(--fg-primary)] group-hover:text-[var(--accent-bright)]">
                          {note.title}
                        </span>
                      </div>
                      <p className="max-w-[58ch] meta-sm text-[var(--fg-secondary)]">{note.summary}</p>
                    </div>

                    <div className="flex shrink-0 items-center gap-3 font-mono-tech meta-sm tabular-nums text-[var(--fg-muted)]">
                      <ScrambleText text={note.topic} trigger="hover" />
                      <span>·</span>
                      <span>{note.dateLabel}</span>
                      <ArrowUpRight
                        size={16}
                        className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent-bright)]"
                      />
                    </div>
                  </a>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </LazyMotion>
  );
}
