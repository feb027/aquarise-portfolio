import { useEffect, useState } from 'react';
import { Bookmark, Check, Link2, Sparkles, Type } from 'lucide-react';
import { toast } from 'sonner';
import { SafeNumberFlow as NumberFlow } from '@/components/ui/SafeNumberFlow';
import { soundEngine } from '@/features/audio/sound-engine';
import { IconSwap } from '@/components/ui/IconSwap';

interface HeadingItem {
  id: string;
  text: string;
}

interface NoteReaderRailProps {
  slug: string;
  readingMinutes: number;
  topic: string;
  dateLabel: string;
}

export function NoteReaderRail({
  slug,
  readingMinutes,
  topic,
  dateLabel,
}: NoteReaderRailProps) {
  const [progress, setProgress] = useState(0);
  const [headings, setHeadings] = useState<HeadingItem[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [relaxedType, setRelaxedType] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [resonateCount, setResonateCount] = useState(0);

  // Sync bookmark & resonate taps from localStorage client-side only
  useEffect(() => {
    try {
      setBookmarked(localStorage.getItem(`aquarise:bookmark:${slug}`) === '1');
      const savedRes = Number(localStorage.getItem(`aquarise:resonate:${slug}`) ?? '0');
      setResonateCount(Number.isFinite(savedRes) ? savedRes : 0);
    } catch {}
  }, [slug]);

  // Apply reading scale class to essay container
  useEffect(() => {
    const prose = document.getElementById('note-editorial-body');
    if (!prose) return;
    prose.dataset.scale = relaxedType ? 'relaxed' : 'default';
  }, [relaxedType]);

  // Track scroll reading progress & active h2 section via IntersectionObserver
  useEffect(() => {
    const prose = document.getElementById('note-editorial-body');
    if (prose) {
      const h2s = Array.from(prose.querySelectorAll('h2'));
      const list: HeadingItem[] = h2s.map((el, idx) => {
        if (!el.id) {
          el.id = `section-${idx + 1}`;
        }
        return { id: el.id, text: el.textContent?.trim() || `Section ${idx + 1}` };
      });
      setHeadings(list);
      if (list[0]) setActiveId(list[0].id);

      const io = new IntersectionObserver(
        (entries) => {
          const visible = entries.find((entry) => entry.isIntersecting);
          if (visible?.target.id) {
            setActiveId(visible.target.id);
          }
        },
        { rootMargin: '-18% 0px -65% 0px', threshold: 0 }
      );
      h2s.forEach((h) => io.observe(h));

      const onScroll = () => {
        const doc = document.documentElement;
        const max = Math.max(1, doc.scrollHeight - window.innerHeight);
        const pct = Math.max(0, Math.min(100, Math.round((window.scrollY / max) * 100)));
        setProgress(pct);
      };
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });

      return () => {
        io.disconnect();
        window.removeEventListener('scroll', onScroll);
      };
    }
  }, [slug]);

  const handleToggleBookmark = () => {
    const next = !bookmarked;
    setBookmarked(next);
    soundEngine.playSwitch(next);
    try {
      localStorage.setItem(`aquarise:bookmark:${slug}`, next ? '1' : '0');
    } catch {}
    toast(next ? 'Note saved locally' : 'Removed from saved notes');
  };

  const handleCopyLink = () => {
    if (typeof window === 'undefined') return;
    void navigator.clipboard?.writeText(window.location.href);
    soundEngine.playLockIn();
    setCopiedLink(true);
    toast.success('Note URL copied');
    window.setTimeout(() => setCopiedLink(false), 1600);
  };

  const handleResonate = () => {
    const next = Math.min(99, resonateCount + 1);
    setResonateCount(next);
    soundEngine.playSynthNote(next % 10);
    try {
      localStorage.setItem(`aquarise:resonate:${slug}`, String(next));
    } catch {}
  };

  return (
    <>
      {/* Top 2px Hairline Reading Progress Bar — pure compositor scaleX */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-40 h-[2px] bg-transparent">
        <div
          className="h-full w-full bg-[var(--accent-bright)] transition-transform duration-100 ease-out"
          style={{
            transform: `scaleX(${progress / 100})`,
            transformOrigin: 'left center',
          }}
        />
      </div>

      {/* Sticky Editorial Marginalia Rail */}
      <aside className="space-y-6 lg:sticky lg:top-28">
        <div className="space-y-2 border-b border-[var(--border-hairline)] pb-5 font-mono-tech text-[12px] tabular-nums">
          <div className="flex items-center justify-between text-[var(--fg-secondary)]">
            <span>{topic}</span>
            <span className="text-[var(--accent-bright)]">{progress}% read</span>
          </div>
          <div className="flex items-center justify-between text-[var(--fg-muted)]">
            <span>{dateLabel}</span>
            <span>{readingMinutes} min read</span>
          </div>
        </div>

        {/* Auto-tracked Section Marginalia (desktop sidebar only so mobile jumps straight to reading) */}
        {headings.length > 0 && (
          <nav aria-label="Note sections" className="hidden space-y-2 border-b border-[var(--border-hairline)] pb-5 lg:block">
            <div className="font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[var(--fg-muted)]">
              On this page
            </div>
            <ul className="space-y-1.5">
              {headings.map((h) => {
                const isCurrent = activeId === h.id;
                return (
                  <li key={h.id}>
                    <a
                      href={`#${h.id}`}
                      onClick={() => soundEngine.playHoverTick(1)}
                      className={`block border-l-2 py-0.5 pl-3 meta-sm transition-colors ${
                        isCurrent
                          ? 'border-[var(--accent-bright)] font-medium text-[var(--fg-primary)]'
                          : 'border-transparent text-[var(--fg-muted)] hover:text-[var(--fg-secondary)]'
                      }`}
                    >
                      {h.text}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}

        {/* Interactive Reader Tools */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleResonate}
            className="btn-tactile inline-flex h-11 items-center gap-1.5 rounded-full border px-3.5 font-mono-tech text-[12px] tabular-nums sm:h-9 sm:px-3"
            style={{
              borderColor: resonateCount > 0 ? 'var(--accent)' : 'var(--border-hairline)',
              color: resonateCount > 0 ? 'var(--accent-bright)' : 'var(--fg-secondary)',
            }}
            title="Tap if this note resonated"
          >
            <Sparkles size={13} />
            <NumberFlow value={resonateCount} />
          </button>

          <button
            type="button"
            onClick={() => {
              setRelaxedType((v) => !v);
              soundEngine.playSwitch(!relaxedType);
            }}
            className="btn-tactile inline-flex h-11 items-center gap-1.5 rounded-full border border-[var(--border-hairline)] px-3.5 meta-sm text-[var(--fg-secondary)] hover:border-[var(--accent)] hover:text-[var(--fg-primary)] sm:h-9 sm:px-3"
            title="Toggle reading text scale"
          >
            <Type size={13} />
            <span>{relaxedType ? 'Relaxed' : 'Standard'}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleBookmark}
            className="btn-tactile inline-flex h-11 items-center gap-1.5 rounded-full border px-3.5 meta-sm sm:h-9 sm:px-3"
            style={{
              borderColor: bookmarked ? 'var(--accent)' : 'var(--border-hairline)',
              color: bookmarked ? 'var(--accent-bright)' : 'var(--fg-secondary)',
            }}
          >
            <Bookmark size={13} fill={bookmarked ? 'currentColor' : 'none'} />
            <span>{bookmarked ? 'Saved' : 'Save'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            className="btn-tactile inline-flex h-11 items-center gap-1.5 rounded-full border border-[var(--border-hairline)] px-3.5 meta-sm text-[var(--fg-secondary)] hover:border-[var(--accent)] hover:text-[var(--fg-primary)] sm:h-9 sm:px-3"
          >
            <IconSwap
              swapped={copiedLink}
              sizeClass="h-3.5 w-3.5"
              defaultIcon={<Link2 size={13} />}
              swappedIcon={<Check size={13} />}
            />
            <span>{copiedLink ? 'Copied' : 'Share'}</span>
          </button>

          <span className="sr-only" role="status" aria-live="polite">
            {copiedLink ? 'Note URL copied to clipboard' : ''}
          </span>
        </div>
      </aside>
    </>
  );
}
