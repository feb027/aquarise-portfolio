import { useEffect, useState } from 'react';
import { LazyMotion, MotionConfig, m } from 'motion/react';
import { toast } from 'sonner';
import { ArrowUpRight, Check, Clock, Copy, Download, FileText, Mail } from 'lucide-react';
import { loadMotionFeatures } from '@/lib/motion-features';
import { PROFILE } from '@/data/profile';
import { soundEngine } from '@/features/audio/sound-engine';
import { navigateDirectionalWipe } from '@/lib/navigation';
import { IconSwap } from '@/components/ui/IconSwap';

const CHANNELS = [
  { label: 'GitHub', handle: '@feb027', detail: '48 public repos · code & experiments', href: PROFILE.links.github },
  { label: 'LinkedIn', handle: 'febnawan-fr', detail: 'Experience, education, & roles', href: PROFILE.links.linkedin },
  { label: 'Steam', handle: 'feb07_', detail: 'CS2 · Destiny 2 · 335 games', href: PROFILE.links.steam },
  { label: 'osu!', handle: 'Feb07', detail: 'osu!standard · 6-digit', href: PROFILE.links.osu },
] as const;

function describeWibHour(h: number): string {
  if (h >= 9 && h < 22) return 'Active hours · Fast reply';
  if (h >= 22 || h < 1) return 'Late coding or FPS / osu! session';
  return 'Sleeping · Replies in the morning';
}

export function ContactSignal() {
  const [mounted, setMounted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [pingKey, setPingKey] = useState(0);
  const [hoveredChannel, setHoveredChannel] = useState<string | null>(null);

  const [wibHour, setWibHour] = useState(16);
  const [inspectHour, setInspectHour] = useState<number | null>(null);
  const [wibTimeText, setWibTimeText] = useState('--:-- WIB');
  const [offsetDiffHours, setOffsetDiffHours] = useState(0);

  const [emailUser, emailDomain] = PROFILE.email.split('@');

  useEffect(() => {
    setMounted(true);
    const syncTime = () => {
      try {
        const now = new Date();
        const parts = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Jakarta',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).formatToParts(now);

        const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '16');
        const minute = parts.find((p) => p.type === 'minute')?.value ?? '00';
        setWibHour(hour);
        setWibTimeText(`${String(hour).padStart(2, '0')}:${minute} WIB`);

        const visitorOffsetMin = -now.getTimezoneOffset();
        setOffsetDiffHours(Math.round((visitorOffsetMin - 420) / 60));
      } catch {
        setWibTimeText('UTC+7');
      }
    };

    syncTime();
    const id = window.setInterval(syncTime, 30000);
    return () => window.clearInterval(id);
  }, []);

  const displayedHour = inspectHour ?? wibHour;
  const visitorMappedHour = (displayedHour + offsetDiffHours + 24) % 24;
  const diffLabel =
    offsetDiffHours === 0
      ? 'Same timezone as you'
      : offsetDiffHours > 0
        ? `You are +${offsetDiffHours}h ahead`
        : `You are ${offsetDiffHours}h behind`;

  const handleCopyEmail = () => {
    void navigator.clipboard?.writeText(PROFILE.email);
    soundEngine.playLockIn();
    setCopied(true);
    setPingKey((k) => k + 1);
    toast.success('Email address copied to clipboard');
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={loadMotionFeatures} strict>
        <div className="space-y-14">
          {/* Monumental Direct-Connect Signal Hero — Zero Form / Zero Composer */}
          <header className="space-y-6 border-b border-[var(--border-hairline)] pb-10">
            <div className="flex flex-wrap items-center gap-2.5 font-mono-tech text-[12px] text-[var(--accent-bright)]">
              <span className="relative flex h-2.5 w-2.5 items-center justify-center">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--accent-bright)] opacity-50 motion-reduce:animate-none" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--accent-bright)]" />
              </span>
              <span>OPEN FOR ROLES &amp; COLLABORATIONS</span>
            </div>

          <h1 className="hero-display max-w-[14ch] text-[var(--fg-primary)]">
            Let&apos;s build something fast.
          </h1>
          <p className="body-copy text-[var(--fg-secondary)]">
            {PROFILE.availability} Based in {PROFILE.location}.
          </p>

          {/* Clickable Giant Email + Instant Copy Ripple + Direct Mailto */}
          <div className="flex flex-col items-start gap-4 pt-2">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="group relative text-left"
            >
              {pingKey > 0 && (
                <m.span
                  key={pingKey}
                  initial={{ scale: 0.96, opacity: 0.65 }}
                  animate={{ scale: 1.06, opacity: 0 }}
                  transition={{ duration: 0.45, ease: 'easeOut' }}
                  className="pointer-events-none absolute -inset-2 rounded-[14px] border border-[var(--accent-bright)]"
                />
              )}
              <span className="break-all text-[clamp(1.2rem,3.4vw,2.25rem)] font-semibold tracking-[-0.03em] text-[var(--accent-bright)] underline decoration-transparent underline-offset-8 transition-colors duration-200 group-hover:decoration-[var(--accent-bright)]">
                <span>{emailUser}</span>
                <span>@{emailDomain}</span>
              </span>
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleCopyEmail}
                className="btn-tactile inline-flex h-11 items-center gap-2 rounded-full px-4 meta-sm font-medium sm:h-10"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }}
              >
                <IconSwap
                  swapped={copied}
                  sizeClass="h-3.5 w-3.5"
                  defaultIcon={<Copy size={14} />}
                  swappedIcon={<Check size={14} />}
                />
                <span>{copied ? 'Copied email' : 'Copy email'}</span>
                <span className="sr-only" role="status" aria-live="polite">
                  {copied ? 'Email address copied to clipboard' : ''}
                </span>
              </button>

              <a
                href={mounted ? `mailto:${PROFILE.email}` : '#contact-email'}
                onClick={(e) => {
                  if (!mounted) e.preventDefault();
                  soundEngine.playLockIn();
                }}
                className="btn-tactile inline-flex h-10 items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 meta-sm font-medium text-[var(--fg-primary)] hover:border-[var(--accent)]"
              >
                <Mail size={14} />
                <span>Open mail app</span>
              </a>

              <a
                href="/resume"
                onClick={(e) => {
                  e.preventDefault();
                  navigateDirectionalWipe('/resume', 'Resume', 'next', 'DOSSIER');
                }}
                className="btn-tactile inline-flex h-10 items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 meta-sm font-medium text-[var(--fg-secondary)] hover:border-[var(--accent)] hover:text-[var(--fg-primary)]"
              >
                <FileText size={14} />
                <span>Resume</span>
              </a>

              <a
                href="/cv-febnawan.pdf"
                download="CV-Febnawan-Fatur-Rochman.pdf"
                onClick={() => soundEngine.playLockIn()}
                className="btn-tactile inline-flex h-10 items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 meta-sm font-medium text-[var(--fg-secondary)] hover:border-[var(--accent)] hover:text-[var(--fg-primary)]"
              >
                <Download size={14} />
                <span>CV PDF</span>
              </a>
            </div>
          </div>
        </header>

        {/* Interactive 24-Hour Timezone Scrubber (Hover/Tap any hour to compare WIB vs Visitor time) */}
        <section aria-label="Interactive timezone overlap scrubber" className="space-y-4">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 font-mono-tech meta-sm text-[var(--fg-primary)]">
                <Clock size={14} className="text-[var(--accent-bright)]" />
                <span className="tabular-nums">
                  {inspectHour !== null
                    ? `${String(displayedHour).padStart(2, '0')}:00 WIB`
                    : wibTimeText}
                </span>
                <span className="text-[var(--fg-muted)]">·</span>
                <span className="text-[var(--accent-bright)]">
                  {describeWibHour(displayedHour)}
                </span>
              </div>
              <p className="font-mono-tech text-[12px] text-[var(--fg-muted)]">
                {inspectHour !== null
                  ? `At ${String(displayedHour).padStart(2, '0')}:00 in Tasikmalaya, it is ${String(visitorMappedHour).padStart(2, '0')}:00 for you`
                  : `${diffLabel} · Scrub the 24h bar below to inspect overlap`}
              </p>
            </div>

            {inspectHour !== null && (
              <button
                type="button"
                onClick={() => setInspectHour(null)}
                className="w-fit font-mono-tech text-[12px] text-[var(--fg-secondary)] underline underline-offset-4 hover:text-[var(--accent-bright)]"
              >
                Reset to live
              </button>
            )}
          </div>

          <div
            className="grid grid-cols-12 gap-1 sm:grid-cols-24"
            onMouseLeave={() => setInspectHour(null)}
          >
            {Array.from({ length: 24 }).map((_, h) => {
              const isNow = h === wibHour;
              const isInspected = h === inspectHour;
              const isActiveWindow = h >= 9 && h < 22;
              return (
                <button
                  key={h}
                  type="button"
                  aria-label={`Inspect ${String(h).padStart(2, '0')}:00 WIB`}
                  onMouseEnter={() => {
                    setInspectHour(h);
                    soundEngine.playHoverTick(h % 5);
                  }}
                  onClick={() => {
                    setInspectHour(h);
                    soundEngine.playHoverTick(h % 5);
                  }}
                  className="group flex h-11 flex-col items-center justify-end gap-1 rounded-[4px] py-1"
                >
                  <span className="flex h-7 w-full items-end">
                    <span
                      className="h-full w-full origin-bottom rounded-[2px] transition-[transform,background-color] duration-150 ease-out"
                      style={{
                        transform: `scaleY(${isInspected || isNow ? 1 : isActiveWindow ? 0.57 : 0.29})`,
                        backgroundColor:
                          isInspected || isNow
                            ? 'var(--accent-bright)'
                            : isActiveWindow
                              ? 'var(--accent-soft)'
                              : 'var(--border-hairline)',
                      }}
                    />
                  </span>
                  <span className="font-mono-tech text-[9px] tabular-nums text-[var(--fg-muted)]">
                    {h % 6 === 0 ? String(h).padStart(2, '0') : ''}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Full-Bleed Kinetic Link Rails */}
        <section aria-label="External profiles" className="space-y-4">
          <h2 className="page-heading text-[var(--fg-primary)]">Elsewhere</h2>
          <div className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
            {CHANNELS.map((ch, idx) => {
              const isHovered = hoveredChannel === ch.label;
              return (
                <a
                  key={ch.label}
                  href={ch.href}
                  target="_blank"
                  rel="noreferrer"
                  onMouseEnter={() => {
                    setHoveredChannel(ch.label);
                    soundEngine.playHoverTick(idx);
                  }}
                  onMouseLeave={() => setHoveredChannel(null)}
                  className="group relative flex items-center justify-between gap-4 py-5 transition-colors duration-150"
                >
                  {isHovered && (
                    <m.span
                      layoutId="contact-rail-highlight"
                      transition={{ type: 'spring', bounce: 0, duration: 0.25 }}
                      className="pointer-events-none absolute inset-y-1 -left-3 hidden w-[2px] bg-[var(--accent-bright)] sm:block"
                    />
                  )}

                  <div className="flex items-baseline gap-3 transition-transform duration-200 group-hover:translate-x-2">
                    <span className="text-[19px] font-semibold tracking-[-0.02em] text-[var(--fg-primary)] group-hover:text-[var(--accent-bright)]">
                      {ch.label}
                    </span>
                    <span className="font-mono-tech text-[12px] text-[var(--fg-muted)]">
                      {ch.handle}
                    </span>
                  </div>

                  <span className="flex shrink-0 items-center gap-2.5 font-mono-tech meta-sm text-[var(--fg-secondary)] group-hover:text-[var(--fg-primary)]">
                    <span className="hidden sm:inline">{ch.detail}</span>
                    <ArrowUpRight
                      size={16}
                      className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent-bright)]"
                    />
                  </span>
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
