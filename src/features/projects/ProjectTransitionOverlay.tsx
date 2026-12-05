import { useStore } from '@nanostores/react';
import { $transitionCurtain, type PortalId } from '@/lib/navigation';
import type { ProjectVisualPattern } from './project-themes';

function DirectionalTransitionMotif({
  direction,
  accent,
}: {
  direction: 'next' | 'prev';
  accent: string;
}) {
  const isNext = direction === 'next';
  return (
    <svg viewBox="0 0 112 112" className="h-24 w-24" fill="none" aria-hidden="true">
      {/* Subtle outer rotating dashed ring */}
      <g style={{ transformOrigin: '56px 56px', animation: 'curtain-spin 5s linear infinite' }}>
        <circle
          cx="56"
          cy="56"
          r="40"
          stroke={accent}
          strokeWidth="1.2"
          strokeOpacity="0.35"
          strokeDasharray="6 7"
        />
      </g>
      {/* Inner crisp ring */}
      <circle
        cx="56"
        cy="56"
        r="26"
        stroke={accent}
        strokeWidth="1.4"
        strokeDasharray="164"
        style={{ animation: 'curtain-ecg-draw 420ms ease-out forwards' }}
      />
      {/* Gliding directional arrow vector */}
      <g
        style={{
          animation: `${isNext ? 'curtain-arrow-next' : 'curtain-arrow-prev'} 460ms cubic-bezier(0.22, 1, 0.36, 1) forwards`,
        }}
      >
        {isNext ? (
          <>
            <line x1="42" y1="56" x2="68" y2="56" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
            <path d="M60 48 L68 56 L60 64" stroke={accent} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="35" cy="56" r="1.8" fill={accent} fillOpacity="0.55" />
          </>
        ) : (
          <>
            <line x1="70" y1="56" x2="44" y2="56" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
            <path d="M52 48 L44 56 L52 64" stroke={accent} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="77" cy="56" r="1.8" fill={accent} fillOpacity="0.55" />
          </>
        )}
      </g>
    </svg>
  );
}

function PortalMotif({ portalId, accent }: { portalId: PortalId; accent: string }) {
  if (portalId === 'about') {
    return (
      <svg viewBox="0 0 112 112" className="h-24 w-24" fill="none" aria-hidden="true">
        <circle cx="56" cy="56" r="42" stroke={accent} strokeWidth="1.25" strokeOpacity="0.3" />
        <circle
          cx="56"
          cy="56"
          r="28"
          stroke={accent}
          strokeWidth="1.5"
          strokeDasharray="176"
          style={{ animation: 'curtain-ecg-draw 460ms ease-out forwards' }}
        />
        <line x1="20" y1="56" x2="92" y2="56" stroke={accent} strokeWidth="1.2" strokeOpacity="0.4" />
        <circle cx="56" cy="56" r="3.5" fill={accent} />
      </svg>
    );
  }

  if (portalId === 'lab') {
    return (
      <svg viewBox="0 0 112 112" className="h-24 w-24" fill="none" aria-hidden="true">
        <g style={{ transformOrigin: '56px 56px', animation: 'curtain-spin 3.2s linear infinite' }}>
          <ellipse cx="56" cy="56" rx="42" ry="16" stroke={accent} strokeWidth="1.4" />
          <ellipse
            cx="56"
            cy="56"
            rx="42"
            ry="16"
            transform="rotate(60 56 56)"
            stroke={accent}
            strokeWidth="1.25"
            strokeOpacity="0.55"
          />
          <ellipse
            cx="56"
            cy="56"
            rx="42"
            ry="16"
            transform="rotate(120 56 56)"
            stroke={accent}
            strokeWidth="1.25"
            strokeOpacity="0.35"
          />
        </g>
        <circle cx="56" cy="56" r="3.5" fill={accent} />
      </svg>
    );
  }

  if (portalId === 'projects') {
    return (
      <svg viewBox="0 0 120 96" className="h-20 w-28" fill="none" aria-hidden="true">
        <rect x="14" y="14" width="40" height="28" rx="4" stroke={accent} strokeWidth="1.5" />
        <rect x="64" y="14" width="42" height="28" rx="4" stroke={accent} strokeWidth="1.5" strokeOpacity="0.45" />
        <path
          d="M14 54 H106 V82 H14 Z"
          stroke={accent}
          strokeWidth="1.5"
          strokeDasharray="240"
          style={{ animation: 'curtain-ecg-draw 480ms ease-out forwards' }}
        />
      </svg>
    );
  }

  if (portalId === 'now') {
    return (
      <svg viewBox="0 0 112 112" className="h-24 w-24" fill="none" aria-hidden="true">
        <circle cx="56" cy="56" r="38" stroke={accent} strokeWidth="1.3" strokeOpacity="0.35" strokeDasharray="3 5" />
        <line
          x1="56"
          y1="56"
          x2="56"
          y2="24"
          stroke={accent}
          strokeWidth="1.6"
          strokeLinecap="round"
          style={{ transformOrigin: '56px 56px', animation: 'curtain-spin 2.2s linear infinite' }}
        />
        <line x1="56" y1="56" x2="78" y2="56" stroke={accent} strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.7" />
        <circle cx="56" cy="56" r="3" fill={accent} />
      </svg>
    );
  }

  // contact: refined concentric signal rings
  return (
    <svg viewBox="0 0 112 112" className="h-24 w-24" fill="none" aria-hidden="true">
      <circle
        cx="56"
        cy="56"
        r="20"
        stroke={accent}
        strokeWidth="1.4"
        style={{ transformOrigin: '56px 56px', animation: 'curtain-ring-expand 720ms cubic-bezier(0.22, 1, 0.36, 1) infinite' }}
      />
      <circle
        cx="56"
        cy="56"
        r="20"
        stroke={accent}
        strokeWidth="1.2"
        strokeOpacity="0.5"
        style={{ transformOrigin: '56px 56px', animation: 'curtain-ring-expand 720ms cubic-bezier(0.22, 1, 0.36, 1) 260ms infinite' }}
      />
      <circle cx="56" cy="56" r="4" fill={accent} />
    </svg>
  );
}

function DeckRetractMotif({ accent }: { accent: string }) {
  const cards = [
    { deg: -24, x: -30, opacity: 0.38, delay: 0 },
    { deg: -12, x: -15, opacity: 0.62, delay: 30 },
    { deg: 0, x: 0, opacity: 1, delay: 60 },
    { deg: 12, x: 15, opacity: 0.62, delay: 30 },
    { deg: 24, x: 30, opacity: 0.38, delay: 0 },
  ];
  return (
    <div className="relative flex h-28 w-48 items-center justify-center" aria-hidden="true">
      {cards.map((c, idx) => {
        const isCenter = idx === 2;
        return (
          <div
            key={c.deg}
            className="absolute flex h-20 w-14 flex-col justify-between rounded-[9px] border p-2"
            style={{
              borderColor: isCenter ? accent : `${accent}66`,
              backgroundColor: isCenter ? 'var(--bg-surface)' : 'transparent',
              opacity: c.opacity,
              zIndex: isCenter ? 10 : 5 - Math.abs(idx - 2),
              transformOrigin: '50% 140%',
              ['--fan-deg' as string]: `${c.deg}deg`,
              ['--fan-x' as string]: `${c.x}px`,
              animation: `curtain-deck-collapse 480ms cubic-bezier(0.22, 1, 0.36, 1) ${c.delay}ms forwards`,
            }}
          >
            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: accent }} />
            <div className="space-y-1">
              <span className="block h-[2px] w-7 rounded-full bg-[var(--fg-primary)]/45" />
              <span className="block h-[2px] w-4 rounded-full" style={{ backgroundColor: accent }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ProjectTransitionMotif({
  pattern,
  accent,
}: {
  pattern: ProjectVisualPattern;
  accent: string;
}) {
  if (pattern === 'waveform') {
    return (
      <svg viewBox="0 0 220 76" className="h-20 w-56" fill="none" aria-hidden="true">
        <path
          d="M8 38 C28 38 30 14 44 14 C58 14 60 62 74 62 C88 62 92 8 110 8 C128 8 132 68 146 68 C160 68 164 20 178 20 C190 20 194 38 212 38"
          stroke={accent}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeDasharray="360"
          style={{ animation: 'curtain-ecg-draw 520ms ease-out forwards' }}
        />
        <line x1="8" y1="38" x2="212" y2="38" stroke={accent} strokeWidth="1" strokeOpacity="0.25" />
      </svg>
    );
  }

  if (pattern === 'oscillator') {
    return (
      <svg viewBox="0 0 220 76" className="h-20 w-56" fill="none" aria-hidden="true">
        <path
          d="M10 54 H30 V22 H48 V54 H66 V22 H84 V54 H126 V22 H144 V54 H162 V22 H180 V54 H210"
          stroke={accent}
          strokeWidth="1.6"
          strokeLinecap="square"
          strokeDasharray="340"
          style={{ animation: 'curtain-ecg-draw 480ms ease-out forwards' }}
        />
      </svg>
    );
  }

  if (pattern === 'midi') {
    return (
      <svg viewBox="0 0 180 84" className="h-20 w-44" fill="none" aria-hidden="true">
        {[18, 44, 70, 96, 122, 148].map((x, i) => (
          <g key={x}>
            <line x1={x} y1="10" x2={x} y2="70" stroke={accent} strokeOpacity="0.2" strokeWidth="1" />
            <rect
              x={x - 4}
              y={14 + (i % 3) * 14}
              width="8"
              height="18"
              rx="4"
              stroke={accent}
              strokeWidth="1.5"
              fill={accent}
              fillOpacity="0.18"
              style={{ animation: `curtain-bar-pulse 520ms ease-in-out ${i * 55}ms infinite` }}
            />
          </g>
        ))}
        <line x1="10" y1="70" x2="170" y2="70" stroke={accent} strokeWidth="1.5" />
      </svg>
    );
  }

  if (pattern === 'bbox' || pattern === 'ids') {
    return (
      <svg viewBox="0 0 160 100" className="h-24 w-40" fill="none" aria-hidden="true">
        <path d="M24 34 V18 H44 M116 18 H136 V34 M136 66 V82 H116 M44 82 H24 V66" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
        <line
          x1="30"
          y1="50"
          x2="130"
          y2="50"
          stroke={accent}
          strokeWidth="1.3"
          strokeOpacity="0.7"
          style={{ animation: 'curtain-scan-sweep 520ms ease-in-out infinite alternate' }}
        />
        <circle cx="80" cy="50" r="3" fill={accent} />
      </svg>
    );
  }

  if (pattern === 'ecg') {
    return (
      <svg viewBox="0 0 230 80" className="h-20 w-56" fill="none" aria-hidden="true">
        <path
          d="M8 44 H54 L66 18 L80 68 L94 36 L106 44 H146 L158 14 L172 70 L184 44 H222"
          stroke={accent}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="340"
          style={{ animation: 'curtain-ecg-draw 520ms ease-out forwards' }}
        />
      </svg>
    );
  }

  if (pattern === 'iris' || pattern === 'watermelon') {
    return (
      <svg viewBox="0 0 112 112" className="h-24 w-24" fill="none" aria-hidden="true">
        <g style={{ transformOrigin: '56px 56px', animation: 'curtain-spin 3.6s linear infinite' }}>
          <circle cx="56" cy="56" r="42" stroke={accent} strokeWidth="1.3" strokeDasharray="8 6" strokeOpacity="0.65" />
        </g>
        <circle cx="56" cy="56" r="24" stroke={accent} strokeWidth="1.5" />
        <circle cx="56" cy="56" r="6" stroke={accent} strokeWidth="1.5" fill={accent} fillOpacity="0.25" />
      </svg>
    );
  }

  if (pattern === 'aquarium') {
    return (
      <svg viewBox="0 0 200 76" className="h-20 w-52" fill="none" aria-hidden="true">
        <path
          d="M12 42 Q38 26 64 42 T116 42 T168 42 T188 42"
          stroke={accent}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeDasharray="260"
          style={{ animation: 'curtain-ecg-draw 520ms ease-out forwards' }}
        />
        <path
          d="M24 54 Q50 40 76 54 T128 54 T180 54"
          stroke={accent}
          strokeWidth="1.2"
          strokeOpacity="0.45"
          strokeLinecap="round"
        />
        <circle cx="146" cy="24" r="3" stroke={accent} strokeWidth="1.3" />
        <circle cx="158" cy="16" r="2" stroke={accent} strokeWidth="1.2" strokeOpacity="0.6" />
      </svg>
    );
  }

  if (pattern === 'thermal') {
    return (
      <svg viewBox="0 0 112 112" className="h-24 w-24" fill="none" aria-hidden="true">
        <g style={{ transformOrigin: '56px 56px', animation: 'curtain-spin 1.4s linear infinite' }}>
          <path d="M56 56 C56 32 76 24 84 40 C72 44 64 48 56 56 Z" stroke={accent} strokeWidth="1.4" />
          <path d="M56 56 C80 56 88 76 72 84 C68 72 64 64 56 56 Z" stroke={accent} strokeWidth="1.4" />
          <path d="M56 56 C56 80 36 88 28 72 C40 68 48 64 56 56 Z" stroke={accent} strokeWidth="1.4" />
          <path d="M56 56 C32 56 24 36 40 28 C44 40 48 48 56 56 Z" stroke={accent} strokeWidth="1.4" />
        </g>
        <circle cx="56" cy="56" r="4" fill={accent} />
      </svg>
    );
  }

  if (pattern === 'dfs' || pattern === 'etl' || pattern === 'sarcasm') {
    return (
      <svg viewBox="0 0 200 92" className="h-20 w-52" fill="none" aria-hidden="true">
        <path
          d="M28 46 H86 L114 24 H172 M86 46 L114 68 H172"
          stroke={accent}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeDasharray="240"
          style={{ animation: 'curtain-ecg-draw 500ms ease-out forwards' }}
        />
        <circle cx="28" cy="46" r="4.5" fill={accent} />
        <circle cx="86" cy="46" r="4" stroke={accent} strokeWidth="1.5" fill="var(--bg-canvas)" />
        <circle cx="172" cy="24" r="4.5" stroke={accent} strokeWidth="1.5" />
        <circle cx="172" cy="68" r="4.5" stroke={accent} strokeWidth="1.5" />
      </svg>
    );
  }

  if (pattern === 'algorithm' || pattern === 'carprice') {
    return (
      <svg viewBox="0 0 180 84" className="h-20 w-44" fill="none" aria-hidden="true">
        <path
          d="M16 64 L48 50 L82 54 L118 30 L164 18"
          stroke={accent}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="220"
          style={{ animation: 'curtain-ecg-draw 480ms ease-out forwards' }}
        />
        {[
          [16, 64],
          [48, 50],
          [82, 54],
          [118, 30],
          [164, 18],
        ].map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="3" fill={accent} />
        ))}
      </svg>
    );
  }

  // blueprint & diagnostic default: refined hairline circuit/ledger schematic
  return (
    <svg viewBox="0 0 200 96" className="h-24 w-52" fill="none" aria-hidden="true">
      <rect x="18" y="16" width="164" height="64" rx="6" stroke={accent} strokeWidth="1.25" strokeOpacity="0.4" strokeDasharray="4 4" />
      <path
        d="M36 48 H84 L102 32 H164"
        stroke={accent}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeDasharray="200"
        style={{ animation: 'curtain-ecg-draw 480ms ease-out forwards' }}
      />
      <path
        d="M84 48 L102 64 H150"
        stroke={accent}
        strokeWidth="1.35"
        strokeOpacity="0.6"
        strokeLinecap="round"
        strokeDasharray="120"
        style={{ animation: 'curtain-ecg-draw 480ms ease-out 70ms forwards' }}
      />
      <circle cx="36" cy="48" r="3.5" fill={accent} />
      <circle cx="164" cy="32" r="3.5" fill={accent} />
      <circle cx="150" cy="64" r="3" stroke={accent} strokeWidth="1.5" />
    </svg>
  );
}

export function ProjectTransitionOverlay() {
  const curtain = useStore($transitionCurtain);
  if (!curtain) return null;

  const isEntering = curtain.phase === 'entering';
  const isRevealing = curtain.phase === 'revealing';

  let clipPath = 'inset(0% 0% 0% 0%)';
  if (curtain.kind === 'portal-iris') {
    clipPath = isEntering
      ? `circle(0% at ${curtain.originX}% ${curtain.originY}%)`
      : isRevealing
        ? 'circle(0% at 50% 0%)'
        : `circle(155% at ${curtain.originX}% ${curtain.originY}%)`;
  } else if (curtain.kind === 'directional-next') {
    clipPath = isEntering
      ? 'inset(0% 0% 0% 100%)'
      : isRevealing
        ? 'inset(0% 100% 0% 0%)'
        : 'inset(0% 0% 0% 0%)';
  } else if (curtain.kind === 'directional-prev') {
    clipPath = isEntering
      ? 'inset(0% 100% 0% 0%)'
      : isRevealing
        ? 'inset(0% 0% 0% 100%)'
        : 'inset(0% 0% 0% 0%)';
  } else if (curtain.kind === 'deck-retract') {
    clipPath = isEntering
      ? 'circle(0% at 50% 50%)'
      : isRevealing
        ? 'circle(0% at 50% 50%)'
        : 'circle(155% at 50% 50%)';
  } else {
    clipPath = isEntering
      ? 'inset(100% 0% 0% 0%)'
      : isRevealing
        ? 'inset(0% 0% 100% 0%)'
        : 'inset(0% 0% 0% 0%)';
  }

  const duration = isRevealing ? '390ms' : '350ms';

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[99999] flex flex-col items-center justify-center px-6"
      style={{
        viewTransitionName: 'aquarise-curtain',
        backgroundColor: 'var(--bg-canvas)',
        clipPath,
        transition: `clip-path ${duration} cubic-bezier(0.22, 1, 0.36, 1)`,
        willChange: 'clip-path',
      }}
      aria-live="polite"
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(62% 54% at 50% 50%, ${curtain.surfaceTint}, transparent 76%)`,
        }}
      />

      <div
        className="relative z-10 flex flex-col items-center gap-4 text-center transition-[transform,opacity] duration-250 ease-out"
        style={{
          opacity: isRevealing ? 0 : 1,
          transform: isRevealing ? 'translateY(-10px) scale(0.97)' : 'translateY(0) scale(1)',
        }}
      >
        {curtain.kind === 'project-theme' && curtain.projectProfile && (
          <ProjectTransitionMotif
            pattern={curtain.projectProfile.pattern}
            accent={curtain.accent}
          />
        )}

        {curtain.kind === 'portal-iris' && curtain.portalId && (
          <PortalMotif portalId={curtain.portalId} accent={curtain.accent} />
        )}

        {curtain.kind === 'deck-retract' && <DeckRetractMotif accent={curtain.accent} />}

        {(curtain.kind === 'directional-next' || curtain.kind === 'directional-prev') && (
          <DirectionalTransitionMotif
            direction={curtain.kind === 'directional-next' ? 'next' : 'prev'}
            accent={curtain.accent}
          />
        )}

        <div className="space-y-1">
          {curtain.subtitle && (
            <div
              className="font-mono-tech text-[11px] font-medium tracking-[0.18em] uppercase"
              style={{ color: curtain.accent }}
            >
              {curtain.subtitle}
            </div>
          )}
          <div className="text-[clamp(1.25rem,2.6vw,1.8rem)] font-semibold tracking-[-0.03em] text-[var(--fg-primary)]">
            {curtain.title}
          </div>
        </div>
      </div>
    </div>
  );
}
