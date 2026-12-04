import { useEffect, useRef, useState } from 'react';
import { SafeNumberFlow as NumberFlow } from '@/components/ui/SafeNumberFlow';
import { soundEngine } from '@/features/audio/sound-engine';

const PATTERNS = [
  { id: '60-2', label: '60-2 Bosch', teeth: 60, missing: 2 },
  { id: '36-1', label: '36-1 Ford', teeth: 36, missing: 1 },
  { id: '24-1', label: '24-1 Honda', teeth: 24, missing: 1 },
] as const;

export function SignalOscillatorWorld({
  accent,
  title,
  variant = 'crank-cam',
}: {
  accent: string;
  title: string;
  variant?: 'crank-cam' | 'ignition-dwell' | 'tooth-editor';
}) {
  const [rpm, setRpm] = useState(variant === 'ignition-dwell' ? 3200 : 2400);
  const [patternIdx, setPatternIdx] = useState(variant === 'tooth-editor' ? 1 : 0);
  const [dwellMs, setDwellMs] = useState(3.2);
  const [customGaps, setCustomGaps] = useState<number[]>([10, 11]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const pat = PATTERNS[patternIdx];
  const stateRef = useRef({ rpm, pat, accent, dwellMs, customGaps, variant });
  stateRef.current = { rpm, pat, accent, dwellMs, customGaps, variant };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let offset = 0;
    let w = 640;
    let h = 152;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(260, Math.floor(rect.width));
      h = Math.max(130, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const draw = () => {
      if (!document.hidden) {
        const {
          rpm: curRpm,
          pat: curPat,
          accent: col,
          dwellMs: curDwell,
          customGaps: curGaps,
          variant: curVar,
        } = stateRef.current;
        ctx.clearRect(0, 0, w, h);
        offset += (curRpm / 1600) * 1.4;

        // Top trace: CKP Crankshaft square wave (or custom editable tooth wheel)
        const toothW = Math.max(8, Math.floor(w / 24));
        const totalCycle = curVar === 'tooth-editor' ? 12 : Math.min(24, curPat.teeth);
        const hiY = 34;
        const loY = 74;

        ctx.beginPath();
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        for (let x = 0; x < w; x += 2) {
          const pos = (x + offset) / toothW;
          const toothNum = Math.floor(pos) % totalCycle;
          const frac = pos - Math.floor(pos);
          const isGap =
            curVar === 'tooth-editor'
              ? curGaps.includes(toothNum)
              : toothNum >= totalCycle - curPat.missing;
          const y = isGap ? loY : frac < 0.5 ? hiY : loY;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Bottom trace: Synced CMP or Ignition Coil Dwell pulse
        const duty = curVar === 'ignition-dwell' ? Math.min(0.46, 0.1 + curDwell * 0.06) : 0.16;
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.72)';
        ctx.lineWidth = 1.6;
        for (let x = 0; x < w; x += 2) {
          const pos = (x + offset) / (toothW * 6);
          const frac = pos - Math.floor(pos);
          const y = frac < duty ? 104 : 132;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      raf = window.requestAnimationFrame(draw);
    };

    raf = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  const freqHz = Math.round((rpm / 60) * pat.teeth);

  return (
    <div className="space-y-5 border-y border-[var(--border-hairline)] py-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {PATTERNS.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setPatternIdx(idx);
                soundEngine.playHoverTick(idx);
              }}
              className="btn-tactile h-9 rounded-full border px-3.5 font-mono-tech text-[12px]"
              style={{
                borderColor: patternIdx === idx ? accent : 'var(--border-hairline)',
                backgroundColor: patternIdx === idx ? accent : 'transparent',
                color: patternIdx === idx ? '#07131D' : 'var(--fg-secondary)',
              }}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4 font-mono-tech text-[12px] tabular-nums">
          <span className="text-[var(--fg-primary)]">
            <NumberFlow value={rpm} /> RPM
          </span>
          <span style={{ color: accent }}>
            <NumberFlow value={freqHz} /> Hz
          </span>
        </div>
      </div>

      <div className="relative overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-surface)]/55">
        <canvas ref={canvasRef} className="block h-[152px] w-full" aria-label={`${title} live waveform`} />
        <span className="pointer-events-none absolute top-2 left-3 font-mono-tech text-[10px] text-[var(--fg-muted)]">
          {variant === 'tooth-editor'
            ? `CUSTOM 12-TOOTH WHEEL (${customGaps.length} MISSING) · SYNC REF`
            : variant === 'ignition-dwell'
              ? `CH1: CKP TRIGGER (${pat.label}) · CH2: COIL DWELL ${dwellMs.toFixed(1)}ms`
              : `CH1: CKP CRANK (${pat.label}) · CH2: CMP / HALL SYNC`}
        </span>
      </div>

      {variant === 'tooth-editor' && (
        <div className="space-y-2">
          <div className="font-mono-tech text-[11px] text-[var(--fg-muted)]">
            Click teeth 1–12 to carve missing-tooth sync gaps in real time
          </div>
          <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-12">
            {Array.from({ length: 12 }, (_, idx) => {
              const isGap = customGaps.includes(idx);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setCustomGaps((prev) =>
                      prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]
                    );
                    soundEngine.playHoverTick(idx % 6);
                  }}
                  className="btn-tactile h-8 rounded-[6px] border font-mono-tech text-[11px] tabular-nums"
                  style={{
                    borderColor: isGap ? 'var(--border-hairline)' : accent,
                    backgroundColor: isGap ? 'transparent' : `${accent}22`,
                    color: isGap ? 'var(--fg-muted)' : 'var(--fg-primary)',
                  }}
                >
                  {isGap ? 'GAP' : `T${idx + 1}`}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-6">
        <label className="flex flex-1 min-w-[200px] items-center gap-4 font-mono-tech text-[12px] text-[var(--fg-secondary)]">
          <span>Engine RPM</span>
          <input
            type="range"
            min={600}
            max={7200}
            step={100}
            value={rpm}
            onChange={(e) => setRpm(Number(e.target.value))}
            className="w-full max-w-xs accent-[var(--project-accent)]"
          />
        </label>

        {variant === 'ignition-dwell' && (
          <label className="flex flex-1 min-w-[200px] items-center gap-4 font-mono-tech text-[12px] text-[var(--fg-secondary)]">
            <span>Coil Dwell ({dwellMs.toFixed(1)} ms)</span>
            <input
              type="range"
              min={1.2}
              max={6.0}
              step={0.2}
              value={dwellMs}
              onChange={(e) => setDwellMs(Number(e.target.value))}
              className="w-full max-w-xs accent-[var(--project-accent)]"
            />
          </label>
        )}
      </div>
    </div>
  );
}
