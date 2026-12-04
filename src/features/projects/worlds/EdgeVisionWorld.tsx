import { useEffect, useRef, useState } from 'react';
import { SafeNumberFlow as NumberFlow } from '@/components/ui/SafeNumberFlow';
import { soundEngine } from '@/features/audio/sound-engine';

interface ModelPreset {
  id: string;
  label: string;
  fps: number;
  p95Ms: number;
  sizeMb: number;
  eventF1: number;
  jitter: number;
  note: string;
}

const MODELS: ModelPreset[] = [
  {
    id: 'y26n-int8',
    label: 'YOLO26n INT8 · 640px',
    fps: 59.98,
    p95Ms: 19.07,
    sizeMb: 3.31,
    eventF1: 78.08,
    jitter: 1.0,
    note: '1.67x speedup over FP32 on i5-12400F CPU-only (4 threads, OpenVINO NNCF).',
  },
  {
    id: 'y26s-480',
    label: 'YOLO26s INT8 · 480px + BoT-SORT',
    fps: 47.47,
    p95Ms: 22.92,
    sizeMb: 10.46,
    eventF1: 81.27,
    jitter: 0.7,
    note: 'Best real-time accuracy configuration (0.04% frame drop, beats 640px nano models).',
  },
  {
    id: 'y26s-fp32',
    label: 'YOLO26s FP32 Baseline',
    fps: 13.61,
    p95Ms: 73.4,
    sizeMb: 38.2,
    eventF1: 81.99,
    jitter: 0.5,
    note: '44.4% frame drop on CPU-only real-time playback without quantization.',
  },
  {
    id: 'y11-naif',
    label: 'YOLO11n INT8-Naive (Paradox Demo)',
    fps: 52.61,
    p95Ms: 21.8,
    sizeMb: 3.18,
    eventF1: 66.01,
    jitter: 6.5,
    note: 'Error Cancellation Paradox: 86 Over-Counts falsely cancel 86 Under-Counts (MAE=0, Event F1 drops to 66.0%).',
  },
];

export function EdgeVisionWorld({ accent }: { accent: string }) {
  const [modelId, setModelId] = useState(MODELS[1].id);
  const [crossCount, setCrossCount] = useState(14);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const active = MODELS.find((m) => m.id === modelId) ?? MODELS[0];
  const activeRef = useRef(active);
  activeRef.current = active;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let w = 680;
    let h = 210;

    const walkers = Array.from({ length: 7 }, (_, i) => ({
      id: i + 1,
      x: (i * 110) % 660,
      y: 36 + (i % 3) * 52,
      vx: 0.9 + (i % 3) * 0.45,
      crossed: false,
    }));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(280, Math.floor(rect.width));
      h = Math.max(180, Math.floor(rect.height));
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
        const cur = activeRef.current;
        tick += 1;
        ctx.clearRect(0, 0, w, h);

        // Virtual counting line in middle
        const lineX = w * 0.56;
        ctx.strokeStyle = accent;
        ctx.lineWidth = 1.6;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.moveTo(lineX, 14);
        ctx.lineTo(lineX, h - 14);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = accent;
        ctx.font = '11px monospace';
        ctx.fillText('VIRTUAL LINE ROI', lineX + 8, 26);

        const speedScale = Math.min(1.5, cur.fps / 42);
        for (let i = 0; i < walkers.length; i++) {
          const p = walkers[i];
          p.x += p.vx * speedScale;
          if (p.x > w + 36) {
            p.x = -36;
            p.crossed = false;
          }
          if (!p.crossed && p.x >= lineX) {
            p.crossed = true;
            setCrossCount((c) => c + 1);
          }

          // Simulate quantization box jitter on naive INT8
          const jx = Math.sin(tick * 0.7 + i * 3) * cur.jitter;
          const jy = Math.cos(tick * 0.9 + i * 2) * cur.jitter;
          const bx = p.x + jx;
          const by = p.y + jy;

          ctx.strokeStyle = p.crossed ? accent : 'rgba(148, 163, 184, 0.72)';
          ctx.lineWidth = p.crossed ? 2 : 1.3;
          ctx.strokeRect(bx, by, 28, 46);

          // ID label (shows unstable ID flip on naive model)
          const displayId =
            cur.id === 'y11-naif' && tick % 24 < 6 ? p.id + 18 : p.id;
          ctx.fillStyle = p.crossed ? accent : 'rgba(148, 163, 184, 0.85)';
          ctx.fillText(`#${displayId}`, bx, by - 4);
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

  return (
    <div className="space-y-6 border-y border-[var(--border-hairline)] py-7">
      {/* Model Selector */}
      <div className="flex flex-wrap gap-1.5">
        {MODELS.map((m, idx) => {
          const selected = m.id === modelId;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setModelId(m.id);
                soundEngine.playHoverTick(idx);
              }}
              className="btn-tactile h-9 rounded-full border px-3.5 font-mono-tech text-[12px] font-medium"
              style={{
                borderColor: selected ? accent : 'var(--border-hairline)',
                backgroundColor: selected ? accent : 'transparent',
                color: selected ? '#07131D' : 'var(--fg-secondary)',
              }}
            >
              {m.label}
            </button>
          );
        })}
      </div>

      {/* Live Virtual Counting Line Canvas */}
      <div className="relative overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-surface)]/50">
        <canvas ref={canvasRef} className="block h-[200px] w-full" aria-label="CPU-only people counting simulation" />
        <div className="pointer-events-none absolute right-3 bottom-2.5 font-mono-tech text-[11px] tabular-nums text-[var(--fg-muted)]">
          Simulated crossings: <strong style={{ color: accent }}>{crossCount}</strong>
        </div>
      </div>

      {/* Real Thesis Telemetry Metrics */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div>
          <div className="font-mono-tech text-[22px] font-semibold tabular-nums text-[var(--fg-primary)]">
            <NumberFlow value={active.fps} format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }} />
            <span className="ml-1 text-[12px]" style={{ color: accent }}>FPS</span>
          </div>
          <div className="text-[12px] text-[var(--fg-muted)]">CPU Throughput</div>
        </div>
        <div>
          <div className="font-mono-tech text-[22px] font-semibold tabular-nums text-[var(--fg-primary)]">
            <NumberFlow value={active.eventF1} format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }} />
            <span className="ml-1 text-[12px]" style={{ color: accent }}>%</span>
          </div>
          <div className="text-[12px] text-[var(--fg-muted)]">Event F1@0.20s</div>
        </div>
        <div>
          <div className="font-mono-tech text-[22px] font-semibold tabular-nums text-[var(--fg-primary)]">
            <NumberFlow value={active.p95Ms} format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }} />
            <span className="ml-1 text-[12px] text-[var(--fg-muted)]">ms</span>
          </div>
          <div className="text-[12px] text-[var(--fg-muted)]">p95 Latency</div>
        </div>
        <div>
          <div className="font-mono-tech text-[22px] font-semibold tabular-nums text-[var(--fg-primary)]">
            <NumberFlow value={active.sizeMb} format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }} />
            <span className="ml-1 text-[12px] text-[var(--fg-muted)]">MB</span>
          </div>
          <div className="text-[12px] text-[var(--fg-muted)]">Model Weight</div>
        </div>
      </div>

      <p className="border-l-2 pl-3.5 meta-sm text-[var(--fg-secondary)]" style={{ borderColor: accent }}>
        {active.note}
      </p>
    </div>
  );
}
