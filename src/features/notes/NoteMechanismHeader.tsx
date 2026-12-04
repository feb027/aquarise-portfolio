import { useState, type PointerEvent } from 'react';
import { soundEngine } from '@/features/audio/sound-engine';

interface NoteMechanismHeaderProps {
  slug: string;
}

/**
 * SayBackend-style cursor-reactive 1.5px SVG mechanism header tailored per note.
 * Zero heavy canvas loops — pure lightweight SVG path reactivity on pointer move.
 */
export function NoteMechanismHeader({ slug }: NoteMechanismHeaderProps) {
  const [normX, setNormX] = useState(0.5);
  const [normY, setNormY] = useState(0.5);
  const [activeString, setActiveString] = useState<number | null>(null);
  const [hits, setHits] = useState(0);

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height)));
    setNormX(x);
    setNormY(y);
  };

  // 1. Web Audio note: playable 7-string pentatonic oscillator
  if (slug.includes('audio')) {
    const notes = ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5'];
    return (
      <div
        onPointerMove={handleMove}
        onPointerLeave={() => setActiveString(null)}
        className="relative overflow-hidden rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]/45 px-4 py-3"
      >
        <div className="mb-1.5 flex items-center justify-between font-mono-tech text-[11px] text-[var(--fg-muted)]">
          <span>INTERACTIVE OSCILLATOR · SWEEP OR TAP STRINGS</span>
          <span className="tabular-nums text-[var(--accent-bright)]">
            {activeString !== null ? `${notes[activeString]} · PURE SINE` : '0 KB MP3'}
          </span>
        </div>
        <svg viewBox="0 0 640 72" className="block h-[72px] w-full" fill="none">
          {notes.map((label, i) => {
            const y = 10 + i * 9;
            const bend = activeString === i ? (normY - 0.5) * 18 : 0;
            const cx = Math.round(normX * 640);
            return (
              <g
                key={label}
                onPointerEnter={() => {
                  setActiveString(i);
                  soundEngine.playStringPluck(i, 0.75);
                }}
                onClick={() => {
                  setActiveString(i);
                  soundEngine.playStringPluck(i, 1);
                }}
                className="cursor-pointer"
              >
                <rect x="0" y={y - 4} width="640" height="8" fill="transparent" />
                <path
                  d={`M0 ${y} Q${cx} ${y + bend} 640 ${y}`}
                  stroke={activeString === i ? 'var(--accent-bright)' : 'var(--border-strong)'}
                  strokeWidth={activeString === i ? '1.8' : '1'}
                />
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  // 2. FPS / osu! UI craft note: approach circle & spring reticle
  if (slug.includes('osu') || slug.includes('fps')) {
    const cx = 60 + normX * 520;
    const cy = 18 + normY * 44;
    const approachR = 14 + Math.abs(0.5 - normX) * 28;
    return (
      <div
        onPointerMove={handleMove}
        onClick={() => {
          setHits((h) => h + 1);
          soundEngine.playHitConfirm(hits + 1, true);
        }}
        className="relative cursor-crosshair overflow-hidden rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]/45 px-4 py-3"
      >
        <div className="mb-1.5 flex items-center justify-between font-mono-tech text-[11px] text-[var(--fg-muted)]">
          <span>APPROACH RING · MOVE &amp; CLICK TO SNAP</span>
          <span className="tabular-nums text-[var(--accent-bright)]">
            HITS {hits} · &lt; 8ms RESPONSE
          </span>
        </div>
        <svg viewBox="0 0 640 80" className="block h-[80px] w-full" fill="none">
          <line x1={cx} y1="0" x2={cx} y2="80" stroke="var(--border-hairline)" strokeWidth="1" />
          <line x1="0" y1={cy} x2="640" y2={cy} stroke="var(--border-hairline)" strokeWidth="1" />
          <circle
            cx={cx}
            cy={cy}
            r={approachR}
            stroke="var(--accent-bright)"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
          <circle cx={cx} cy={cy} r="13" stroke="var(--accent-bright)" strokeWidth="1.5" />
          <circle cx={cx} cy={cy} r="2.5" fill="var(--accent-bright)" />
        </svg>
      </div>
    );
  }

  // 3. Default (Rebuilding Aquarise v2): 16.6ms frame-budget compositor curve
  const peakX = Math.round(80 + normX * 480);
  const frameMs = (5.4 + normX * 9.8).toFixed(1);
  return (
    <div
      onPointerMove={handleMove}
      className="relative overflow-hidden rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]/45 px-4 py-3"
    >
      <div className="mb-1.5 flex items-center justify-between font-mono-tech text-[11px] text-[var(--fg-muted)]">
        <span>COMPOSITOR FRAME BUDGET · SWEEP ACROSS TIMELINE</span>
        <span className="tabular-nums text-[var(--accent-bright)]">
          {frameMs} ms / 16.6 ms (60 FPS)
        </span>
      </div>
      <svg viewBox="0 0 640 76" className="block h-[76px] w-full" fill="none">
        {/* 16.6ms ceiling line */}
        <line
          x1="0"
          y1="16"
          x2="640"
          y2="16"
          stroke="var(--border-strong)"
          strokeDasharray="4 5"
          strokeWidth="1"
        />
        {/* Smooth compositor wave steered by cursor X */}
        <path
          d={`M0 58 C${Math.max(40, peakX - 110)} 58, ${Math.max(60, peakX - 50)} 22, ${peakX} 22 C${Math.min(580, peakX + 50)} 22, ${Math.min(600, peakX + 110)} 58, 640 58`}
          stroke="var(--accent-bright)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <circle cx={peakX} cy="22" r="3.5" fill="var(--accent-bright)" />
      </svg>
    </div>
  );
}
