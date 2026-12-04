import { useEffect, useState } from 'react';
import { soundEngine } from '@/features/audio/sound-engine';

const PADS = [
  { key: '1', note: 'C4' },
  { key: '2', note: 'D#4' },
  { key: '3', note: 'F4' },
  { key: '4', note: 'G4' },
  { key: 'A', note: 'A#4' },
  { key: 'S', note: 'C5' },
  { key: 'D', note: 'D#5' },
  { key: 'F', note: 'F5' },
  { key: 'G', note: 'G5' },
  { key: 'H', note: 'A#5' },
  { key: 'J', note: 'C6' },
  { key: 'K', note: 'D#6' },
] as const;

export default function SynthPad() {
  const [activePad, setActivePad] = useState<number | null>(null);

  const triggerPad = (index: number) => {
    soundEngine.playSynthNote(index);
    setActivePad(index);
    window.setTimeout(() => {
      setActivePad((curr) => (curr === index ? null : curr));
    }, 170);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      const idx = PADS.findIndex((p) => p.key.toLowerCase() === e.key.toLowerCase());
      if (idx !== -1) {
        triggerPad(idx);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 meta-sm text-[var(--fg-secondary)]">
        <span>C minor pentatonic scale synthesized live in Web Audio API.</span>
        <span className="font-mono-tech text-[var(--fg-muted)]">Keys 1–4, A–K</span>
      </div>

      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
        {PADS.map((pad, idx) => {
          const isLit = activePad === idx;
          return (
            <button
              key={pad.key}
              type="button"
              onPointerDown={() => triggerPad(idx)}
              className="btn-tactile flex h-24 flex-col items-start justify-between rounded-[14px] border p-3.5 text-left"
              style={{
                borderColor: isLit ? '#10B981' : 'var(--border-hairline)',
                backgroundColor: isLit ? 'rgba(16, 185, 129, 0.16)' : 'var(--bg-canvas)',
                transform: isLit ? 'scale(0.97)' : 'scale(1)',
              }}
            >
              <span className="font-mono-tech meta-sm text-[var(--fg-muted)]">{pad.key}</span>
              <span className="text-[16px] font-semibold tracking-[-0.02em] text-[var(--fg-primary)]">
                {pad.note}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
