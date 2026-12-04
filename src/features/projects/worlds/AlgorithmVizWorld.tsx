import { useState } from 'react';
import { Shuffle, ArrowUpDown } from 'lucide-react';
import { soundEngine } from '@/features/audio/sound-engine';

const INITIAL_BARS = [68, 24, 92, 40, 78, 18, 56, 84, 34, 62, 46, 88];

export function AlgorithmVizWorld({
  accent,
  title,
}: {
  accent: string;
  title: string;
}) {
  const [bars, setBars] = useState<number[]>(INITIAL_BARS);
  const [activePair, setActivePair] = useState<[number, number] | null>(null);
  const [ops, setOps] = useState(0);

  const stepSort = () => {
    const next = [...bars];
    let swapped = false;
    for (let i = 0; i < next.length - 1; i++) {
      if (next[i] > next[i + 1]) {
        [next[i], next[i + 1]] = [next[i + 1], next[i]];
        setActivePair([i, i + 1]);
        soundEngine.playSynthNote(i % 10);
        swapped = true;
        break;
      }
    }
    if (!swapped) {
      setActivePair(null);
      soundEngine.playHitConfirm(6, true);
    } else {
      setBars(next);
      setOps((c) => c + 1);
    }
  };

  const sortInstant = () => {
    setBars((prev) => [...prev].sort((a, b) => a - b));
    setActivePair(null);
    soundEngine.playHitConfirm(8, true);
  };

  const shuffleBars = () => {
    const copy = [...bars];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    setBars(copy);
    setActivePair(null);
    setOps(0);
    soundEngine.playShuffle();
  };

  return (
    <div className="space-y-5 border-y border-[var(--border-hairline)] py-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={stepSort}
            className="btn-tactile inline-flex h-9 items-center gap-1.5 rounded-full px-4 meta-sm font-medium"
            style={{ backgroundColor: accent, color: '#07131D' }}
          >
            <ArrowUpDown size={13} />
            <span>Step Pass</span>
          </button>
          <button
            type="button"
            onClick={sortInstant}
            className="btn-tactile h-9 rounded-full border border-[var(--border-hairline)] px-3.5 meta-sm text-[var(--fg-primary)] hover:border-[var(--project-accent)]"
          >
            Resolve
          </button>
          <button
            type="button"
            onClick={shuffleBars}
            className="btn-tactile inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border-hairline)] px-3.5 meta-sm text-[var(--fg-secondary)] hover:border-[var(--project-accent)] hover:text-[var(--fg-primary)]"
          >
            <Shuffle size={12} />
            <span>Shuffle</span>
          </button>
        </div>

        <span className="font-mono-tech text-[12px] tabular-nums text-[var(--fg-muted)]">
          {title} · {ops} swaps
        </span>
      </div>

      <div className="flex h-36 items-end gap-2 border border-[var(--border-hairline)] bg-[var(--bg-surface)]/45 p-4">
        {bars.map((val, idx) => {
          const isLit = activePair && (activePair[0] === idx || activePair[1] === idx);
          return (
            <button
              key={idx}
              type="button"
              onClick={() => {
                soundEngine.playSynthNote(idx % 10);
                setActivePair([idx, idx]);
              }}
              aria-label={`Node value ${val}`}
              className="flex-1 rounded-t-[4px] transition-all duration-200"
              style={{
                height: `${val}%`,
                backgroundColor: isLit ? accent : 'var(--border-strong)',
                opacity: isLit ? 1 : 0.72,
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
