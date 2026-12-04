import { useEffect, useRef, useState } from 'react';
import { SafeNumberFlow as NumberFlow } from '@/components/ui/SafeNumberFlow';
import { soundEngine } from '@/features/audio/sound-engine';

type TrafficMode = 'normal' | 'udp-flood' | 'syn-flood';

const MODES: Record<
  TrafficMode,
  { label: string; pps: number; score: number; verdict: string; proto: string }
> = {
  normal: {
    label: 'Normal IoT Telemetry',
    pps: 42,
    score: 0.04,
    verdict: 'BENIGN · ALLOW',
    proto: 'MQTT / 1883',
  },
  'udp-flood': {
    label: 'BoT-IoT UDP Flood',
    pps: 14820,
    score: 0.98,
    verdict: 'DOS ANOMALY · BLOCK',
    proto: 'UDP / 80',
  },
  'syn-flood': {
    label: 'TCP SYN Exhaustion',
    pps: 9640,
    score: 0.94,
    verdict: 'SYN FLOOD · MITIGATE',
    proto: 'TCP / 443',
  },
};

export function IotIdsWorld({ accent }: { accent: string }) {
  const [mode, setMode] = useState<TrafficMode>('normal');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const modeRef = useRef<TrafficMode>(mode);
  modeRef.current = mode;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let w = 640;
    let h = 136;
    const samples: number[] = Array.from({ length: 72 }, () => 0.12);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(260, Math.floor(rect.width));
      h = Math.max(120, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let tick = 0;
    const draw = () => {
      if (!document.hidden) {
        tick += 1;
        if (tick % 3 === 0) {
          const cur = modeRef.current;
          const base = cur === 'normal' ? 0.14 : cur === 'udp-flood' ? 0.86 : 0.72;
          const jitter = cur === 'normal' ? 0.1 : 0.22;
          samples.shift();
          samples.push(Math.max(0.05, Math.min(0.98, base + (Math.random() - 0.5) * jitter)));
        }

        ctx.clearRect(0, 0, w, h);

        // Threshold dashed line (IDS anomaly cut at 0.55)
        const threshY = h * (1 - 0.55);
        ctx.beginPath();
        ctx.setLineDash([4, 5]);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
        ctx.moveTo(0, threshY);
        ctx.lineTo(w, threshY);
        ctx.stroke();
        ctx.setLineDash([]);

        // Packet rate bar spectrum
        const cur = modeRef.current;
        const barW = w / samples.length;
        for (let i = 0; i < samples.length; i++) {
          const v = samples[i];
          const bh = v * (h - 24);
          const x = i * barW;
          const y = h - bh;
          ctx.fillStyle = v > 0.55 && cur !== 'normal' ? accent : 'rgba(148, 163, 184, 0.34)';
          ctx.fillRect(x + 1, y, Math.max(2, barW - 2.5), bh);
        }
      }
      raf = window.requestAnimationFrame(draw);
    };

    raf = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [accent]);

  const info = MODES[mode];

  return (
    <div className="space-y-5 border-y border-[var(--border-hairline)] py-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(MODES) as TrafficMode[]).map((key, idx) => {
            const active = mode === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setMode(key);
                  soundEngine.playHoverTick(idx);
                }}
                className="btn-tactile h-9 rounded-full border px-3.5 font-mono-tech text-[12px]"
                style={{
                  borderColor: active ? accent : 'var(--border-hairline)',
                  backgroundColor: active ? accent : 'transparent',
                  color: active ? '#07131D' : 'var(--fg-secondary)',
                }}
              >
                {MODES[key].label}
              </button>
            );
          })}
        </div>

        <div className="font-mono-tech text-[12px] font-semibold tracking-[0.06em]" style={{ color: accent }}>
          {info.verdict}
        </div>
      </div>

      <div className="relative overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-surface)]/55">
        <canvas ref={canvasRef} className="block h-[136px] w-full" aria-label="IoT IDS packet anomaly rate stream" />
        <span className="pointer-events-none absolute top-2 left-3 font-mono-tech text-[10px] text-[var(--fg-muted)]">
          IDS DECISION THRESHOLD 0.55 · {info.proto}
        </span>
      </div>

      <div className="grid grid-cols-3 divide-x divide-[var(--border-hairline)] font-mono-tech text-[12px] tabular-nums">
        <div className="pr-4">
          <div className="text-[var(--fg-muted)]">Packet Rate</div>
          <div className="mt-1 text-[17px] font-semibold text-[var(--fg-primary)]">
            <NumberFlow value={info.pps} /> <span className="text-[11px] font-normal text-[var(--fg-muted)]">pkt/s</span>
          </div>
        </div>
        <div className="px-4">
          <div className="text-[var(--fg-muted)]">Anomaly Score</div>
          <div className="mt-1 text-[17px] font-semibold" style={{ color: accent }}>
            <NumberFlow value={info.score} format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }} />
          </div>
        </div>
        <div className="pl-4">
          <div className="text-[var(--fg-muted)]">Dataset Scope</div>
          <div className="mt-1 text-[17px] font-semibold text-[var(--fg-primary)]">BoT-IoT</div>
        </div>
      </div>
    </div>
  );
}
