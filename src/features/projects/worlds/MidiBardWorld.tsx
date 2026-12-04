import { useEffect, useRef, useState } from 'react';
import { Play, Square } from 'lucide-react';
import { soundEngine } from '@/features/audio/sound-engine';

const KEYS = [
  { key: 'Q', note: 'C4', idx: 0 },
  { key: 'W', note: 'Eb4', idx: 1 },
  { key: 'E', note: 'F4', idx: 2 },
  { key: 'R', note: 'G4', idx: 3 },
  { key: 'T', note: 'Bb4', idx: 4 },
  { key: 'Y', note: 'C5', idx: 5 },
  { key: 'U', note: 'Eb5', idx: 6 },
  { key: 'I', note: 'F5', idx: 7 },
  { key: 'O', note: 'G5', idx: 8 },
  { key: 'P', note: 'Bb5', idx: 9 },
] as const;

const DEMO_MELODY = [0, 2, 3, 5, 4, 3, 2, 0, 5, 7, 6, 5, 3, 2, 3, 0];

export function MidiBardWorld({ accent }: { accent: string }) {
  const [playing, setPlaying] = useState(false);
  const [speedPct, setSpeedPct] = useState(100);
  const [humanizeMs, setHumanizeMs] = useState(12);
  const [activeKey, setActiveKey] = useState<number | null>(null);
  const [stepIdx, setStepIdx] = useState(0);

  const timerRef = useRef<number | null>(null);
  const stateRef = useRef({ playing, speedPct, humanizeMs });
  stateRef.current = { playing, speedPct, humanizeMs };

  useEffect(() => {
    if (!playing) {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      return;
    }

    let cursor = 0;
    const tick = () => {
      if (!stateRef.current.playing) return;
      const noteIdx = DEMO_MELODY[cursor % DEMO_MELODY.length];
      setActiveKey(noteIdx);
      setStepIdx(cursor % DEMO_MELODY.length);
      soundEngine.playSynthNote(noteIdx);
      cursor += 1;

      const baseDelay = Math.round(230 / (stateRef.current.speedPct / 100));
      const jitter = Math.round((Math.random() - 0.5) * 2 * stateRef.current.humanizeMs);
      timerRef.current = window.setTimeout(tick, Math.max(95, baseDelay + jitter));
    };

    tick();
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [playing]);

  const pressKey = (idx: number) => {
    setActiveKey(idx);
    soundEngine.playSynthNote(idx);
    window.setTimeout(() => {
      setActiveKey((cur) => (cur === idx ? null : cur));
    }, 180);
  };

  return (
    <div className="space-y-6 border-y border-[var(--border-hairline)] py-7">
      {/* Top Auto-Bard Player Controls (mirrors real WWM AutoBard settings) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="btn-tactile inline-flex h-10 items-center gap-2 rounded-full px-5 meta-sm font-medium"
          style={{ backgroundColor: accent, color: '#07131D' }}
        >
          {playing ? <Square size={13} fill="currentColor" /> : <Play size={13} fill="currentColor" />}
          <span>{playing ? 'Stop Sequence (F12)' : 'Play Demo Score (F10)'}</span>
        </button>

        <div className="flex flex-wrap items-center gap-5 font-mono-tech text-[12px] text-[var(--fg-secondary)]">
          <label className="flex items-center gap-2">
            <span>Speed {speedPct}%</span>
            <input
              type="range"
              min={50}
              max={175}
              step={5}
              value={speedPct}
              onChange={(e) => setSpeedPct(Number(e.target.value))}
              className="w-24 accent-[var(--project-accent)]"
            />
          </label>
          <label className="flex items-center gap-2">
            <span>Humanize ±{humanizeMs}ms</span>
            <input
              type="range"
              min={0}
              max={24}
              value={humanizeMs}
              onChange={(e) => setHumanizeMs(Number(e.target.value))}
              className="w-20 accent-[var(--project-accent)]"
            />
          </label>
        </div>
      </div>

      {/* Live Sequence Progress Ribbon */}
      <div className="grid grid-cols-16 gap-1" aria-hidden="true">
        {DEMO_MELODY.map((note, i) => (
          <div
            key={i}
            className="h-2 rounded-[2px] transition-colors duration-100"
            style={{
              backgroundColor:
                playing && i === stepIdx
                  ? accent
                  : note > 4
                    ? 'var(--accent-soft)'
                    : 'var(--border-hairline)',
            }}
          />
        ))}
      </div>

      {/* Interactive 10-Key Where Winds Meet Keystroke Board */}
      <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
        {KEYS.map((k) => {
          const lit = activeKey === k.idx;
          return (
            <button
              key={k.key}
              type="button"
              onPointerDown={() => pressKey(k.idx)}
              className="btn-tactile flex h-28 flex-col items-center justify-between rounded-[12px] border py-3 font-mono-tech transition-all duration-100"
              style={{
                borderColor: lit ? accent : 'var(--border-hairline)',
                backgroundColor: lit ? accent : 'var(--bg-surface)',
                color: lit ? '#07131D' : 'var(--fg-primary)',
                transform: lit ? 'translateY(3px)' : 'translateY(0)',
              }}
            >
              <span className="text-[11px] opacity-70">{k.key}</span>
              <span className="text-[13px] font-semibold">{k.note}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[12px] text-[var(--fg-muted)]">
        <span>Supports .mid / .midi &amp; Sky: CotL .json sheets · Auto-transpose to 36-key range</span>
        <span>Chord strum: 6 ms</span>
      </div>
    </div>
  );
}
