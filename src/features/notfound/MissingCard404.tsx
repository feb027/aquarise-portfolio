import { useEffect, useState } from 'react';
import { LazyMotion, m } from 'motion/react';
import { ArrowUpRight, Compass, RotateCcw } from 'lucide-react';
import { loadMotionFeatures } from '@/lib/motion-features';
import { soundEngine } from '@/features/audio/sound-engine';
import { navigateDirectionalWipe, returnToDeckWithTransition } from '@/lib/navigation';

/**
 * Interactive 404 "Card Dealt Off The Table" matching Aquarise's tactile card deck world.
 * Users can grab & toss the 404 card with spring physics + real cardstock foley before returning.
 */
export function MissingCard404() {
  const [missingPath, setMissingPath] = useState('/unknown-route');
  const [tossCount, setTossCount] = useState(0);

  useEffect(() => {
    setMissingPath(window.location.pathname || '/unknown-route');
  }, []);

  return (
    <LazyMotion features={loadMotionFeatures} strict>
      <div className="relative flex min-h-[72dvh] flex-col items-center justify-center gap-8 text-center">
        {/* Draggable, Spring-Snapping 404 Missing Card */}
        <m.div
          drag
          dragSnapToOrigin
          dragElastic={0.42}
          whileDrag={{ scale: 1.05, rotate: -4, cursor: 'grabbing' }}
          whileHover={{ y: -6, rotate: -1.5 }}
          onDragStart={() => soundEngine.playCardFlick(0)}
          onDragEnd={() => {
            setTossCount((c) => c + 1);
            soundEngine.playCardFlick(4);
          }}
          transition={{ type: 'spring', stiffness: 320, damping: 22 }}
          className="group relative flex h-[310px] w-[238px] cursor-grab flex-col justify-between overflow-hidden rounded-[22px] border border-[var(--accent)]/55 bg-[var(--bg-surface)] p-5 text-left shadow-2xl select-none"
        >
          {/* Subtle cracked diagonal telemetry line */}
          <svg
            viewBox="0 0 240 310"
            className="pointer-events-none absolute inset-0 h-full w-full"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M196 -10 L132 118 L156 138 L86 248 L108 262 L52 320"
              stroke="var(--accent-bright)"
              strokeOpacity="0.28"
              strokeWidth="1.3"
              strokeDasharray="5 5"
            />
            <circle cx="132" cy="118" r="3" fill="var(--accent-bright)" fillOpacity="0.65" />
            <circle cx="86" cy="248" r="3" fill="var(--accent-bright)" fillOpacity="0.65" />
          </svg>

          <div className="relative z-10 flex items-center justify-between font-mono-tech text-[11px]">
            <span className="flex items-center gap-1.5 text-[var(--accent-bright)]">
              <span className="h-2 w-2 rounded-full bg-[var(--accent-bright)]" />
              ERR / 404
            </span>
            <span className="text-[var(--fg-muted)]">DRAG ME</span>
          </div>

          <div className="relative z-10 my-auto space-y-2 py-4">
            <div className="font-mono-tech text-[58px] font-semibold leading-none tracking-[-0.05em] text-[var(--fg-primary)]">
              404
            </div>
            <div className="truncate font-mono-tech text-[11px] text-[var(--fg-muted)]">
              {missingPath}
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-[var(--border-hairline)] pt-3 font-mono-tech text-[11px] text-[var(--fg-secondary)]">
            <span>Card dealt off table</span>
            <span className="tabular-nums text-[var(--accent-bright)]">
              {tossCount > 0 ? `${tossCount}x` : '00/05'}
            </span>
          </div>
        </m.div>

        <div className="max-w-[44ch] space-y-2">
          <h1 className="page-heading text-[var(--fg-primary)]">
            This card isn&apos;t in the deck.
          </h1>
          <p className="meta-sm text-[var(--fg-secondary)]">
            The route doesn&apos;t exist or moved. Toss the card for fun, or deal yourself back into the workspace.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => returnToDeckWithTransition('/', 'Card Deck')}
            className="btn-tactile inline-flex h-10 items-center gap-2 rounded-full px-5 meta-sm font-medium"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }}
          >
            <RotateCcw size={14} />
            <span>Return to Card Deck</span>
          </button>

          <button
            type="button"
            onClick={() => navigateDirectionalWipe('/projects', 'Projects', 'next', 'SELECTED WORK')}
            className="btn-tactile inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 meta-sm font-medium text-[var(--fg-primary)] hover:border-[var(--accent)]"
          >
            <span>Browse Projects</span>
            <ArrowUpRight size={14} />
          </button>

          <button
            type="button"
            onClick={() => navigateDirectionalWipe('/resume', 'Resume', 'next', 'DOSSIER')}
            className="btn-tactile inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--border-hairline)] px-4 meta-sm font-medium text-[var(--fg-secondary)] hover:border-[var(--accent)] hover:text-[var(--fg-primary)]"
          >
            <Compass size={14} />
            <span>Open Resume</span>
          </button>
        </div>
      </div>
    </LazyMotion>
  );
}
