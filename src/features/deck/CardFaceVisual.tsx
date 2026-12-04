import { SafeNumberFlow as NumberFlow } from '@/components/ui/SafeNumberFlow';
import type { PortalCardDef } from '@/data/profile';

interface CardFaceVisualProps {
  portal: PortalCardDef;
  isActive: boolean;
  counts: {
    projects: number;
    lab: number;
    notes: number;
  };
}

/**
 * Distinct, ultra-lightweight visual face for each of the 5 portal cards on "/".
 * Zero heavy images, zero decorative badges, crisp contrast in both Dark and Light themes.
 */
export function CardFaceVisual({ portal, isActive, counts }: CardFaceVisualProps) {
  const strokeMain = isActive ? 'var(--fg-on-active-card)' : 'var(--fg-primary)';
  const strokeMuted = isActive ? 'var(--fg-on-active-card-muted)' : 'var(--fg-secondary)';

  if (portal.id === 'projects') {
    return (
      <div className="flex h-full flex-col justify-between">
        <div className="flex items-baseline justify-between">
          <span
            className="font-mono-tech text-[2.25rem] font-semibold leading-none tracking-[-0.04em]"
            style={{ color: strokeMain }}
          >
            <NumberFlow value={counts.projects} />
          </span>
          <span className="meta-sm font-medium" style={{ color: strokeMuted }}>
            Selected works
          </span>
        </div>

        {/* Crisp miniature hairline index preview */}
        <div className="mt-3 divide-y" style={{ borderColor: isActive ? 'var(--border-active-card)' : 'var(--border-hairline)' }}>
          {['Mic-HP', 'Multitech Hub', 'CogniPulse'].map((name, idx) => (
            <div
              key={name}
              className="flex items-center justify-between py-1.5"
              style={{
                borderColor: isActive ? 'var(--border-active-card)' : 'var(--border-hairline)',
              }}
            >
              <span className="meta-sm font-medium" style={{ color: strokeMain }}>
                {name}
              </span>
              <span
                className="h-1.5 w-6 rounded-full"
                style={{
                  backgroundColor: idx === 0 ? portal.accent : strokeMuted,
                  opacity: idx === 0 ? 1 : 0.25,
                }}
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (portal.id === 'lab') {
    return (
      <div className="flex h-full flex-col items-center justify-center py-2">
        {/* Minimalist FPS crosshair + osu! approach circle motif */}
        <svg viewBox="0 0 180 120" className="h-28 w-44" fill="none" aria-hidden="true">
          <circle cx="90" cy="60" r="44" stroke={portal.accent} strokeOpacity="0.35" strokeWidth="1.5" strokeDasharray="4 4" />
          <circle cx="90" cy="60" r="24" stroke={portal.accent} strokeWidth="2" />
          <circle cx="90" cy="60" r="4" fill={portal.accent} />
          <line x1="90" y1="8" x2="90" y2="26" stroke={strokeMain} strokeOpacity="0.55" strokeWidth="1.5" />
          <line x1="90" y1="94" x2="90" y2="112" stroke={strokeMain} strokeOpacity="0.55" strokeWidth="1.5" />
          <line x1="36" y1="60" x2="54" y2="60" stroke={strokeMain} strokeOpacity="0.55" strokeWidth="1.5" />
          <line x1="126" y1="60" x2="144" y2="60" stroke={strokeMain} strokeOpacity="0.55" strokeWidth="1.5" />
        </svg>
        <div className="mt-2 flex items-center gap-2.5 font-mono-tech text-[12px] whitespace-nowrap" style={{ color: strokeMuted }}>
          <span>Strings</span>
          <span>/</span>
          <span>Orbs</span>
          <span>/</span>
          <span>Aim</span>
        </div>
      </div>
    );
  }

  if (portal.id === 'about') {
    return (
      <div className="flex h-full flex-col justify-between">
        <div className="flex items-center justify-between">
          <div
            className="flex h-11 w-11 items-center justify-center rounded-xl font-mono-tech text-[15px] font-semibold"
            style={{
              backgroundColor: isActive ? 'var(--bg-canvas)' : 'var(--bg-surface-elevated)',
              color: isActive ? 'var(--fg-primary)' : 'var(--fg-primary)',
            }}
          >
            AQ
          </div>
          <span className="meta-sm font-mono-tech" style={{ color: strokeMuted }}>
            ID / FEB07
          </span>
        </div>

        <div className="mt-4 space-y-2">
          <div className="meta-sm font-medium" style={{ color: strokeMain }}>
            Web, Systems, & Edge AI
          </div>
          <div className="meta-sm" style={{ color: strokeMuted }}>
            CS2 · Valorant · Destiny 2 · osu!
          </div>
          <div className="flex items-center gap-1 pt-1" aria-hidden="true">
            {[4, 10, 4, 14, 6, 12, 4, 8, 16, 4, 10, 6].map((w, i) => (
              <span
                key={i}
                className="h-3 rounded-[1px]"
                style={{
                  width: `${w}px`,
                  backgroundColor: i === 3 ? portal.accent : strokeMain,
                  opacity: i === 3 ? 1 : 0.2,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (portal.id === 'now') {
    return (
      <div className="flex h-full flex-col justify-between">
        <div className="flex items-baseline justify-between">
          <span
            className="font-mono-tech text-[2.25rem] font-semibold leading-none tracking-[-0.04em]"
            style={{ color: strokeMain }}
          >
            <NumberFlow value={counts.notes} />
          </span>
          <span className="meta-sm font-mono-tech" style={{ color: strokeMuted }}>
            Dec 2026
          </span>
        </div>

        <div className="mt-4 space-y-2.5">
          <p className="meta-sm font-medium leading-snug" style={{ color: strokeMain }}>
            Shipping fast web craft, Rust audio tools, and final-year thesis benchmarks.
          </p>
          <div className="h-1 w-14 rounded-full" style={{ backgroundColor: portal.accent }} />
        </div>
      </div>
    );
  }

  // Contact card
  return (
    <div className="flex h-full flex-col justify-between">
      <div className="flex items-center justify-between">
        <span className="meta-sm font-mono-tech" style={{ color: strokeMuted }}>
          Direct line
        </span>
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke={portal.accent} strokeWidth="2" aria-hidden="true">
          <path d="M7 17L17 7M17 7H8M17 7v9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      <div className="mt-6 space-y-2">
        <div className="font-mono-tech text-[13px] font-medium tracking-[-0.01em]" style={{ color: strokeMain }}>
          <div>febnawanrochman2</div>
          <div style={{ color: portal.accent }}>@gmail.com</div>
        </div>
        <div className="meta-sm" style={{ color: strokeMuted }}>
          GitHub · LinkedIn · Steam · osu!
        </div>
      </div>
    </div>
  );
}
