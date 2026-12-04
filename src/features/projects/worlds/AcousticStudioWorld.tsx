import { useEffect, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { SafeNumberFlow as NumberFlow } from '@/components/ui/SafeNumberFlow';
import { soundEngine } from '@/features/audio/sound-engine';

const DSP_STAGES = [
  { id: 'hpf', label: '80 Hz HPF', desc: 'Cuts desk thumps & plosives' },
  { id: 'rnnoise', label: 'RNNoise AI', desc: 'Neural fan & room denoiser' },
  { id: 'gate', label: 'Noise Gate', desc: 'Smooth silence expander' },
  { id: 'typing', label: 'Typing Mode', desc: 'Preserves crisp keystrokes' },
  { id: 'limiter', label: 'Soft Limiter', desc: 'Prevents loud shout clipping' },
] as const;

const SOUNDBOARD_PADS = [
  { key: '1', label: 'Ping', note: 0 },
  { key: '2', label: 'Chime', note: 4 },
  { key: '3', label: 'Confirm', note: 7 },
  { key: '4', label: 'Sweep', note: 11 },
] as const;

export function AcousticStudioWorld({ accent }: { accent: string }) {
  const [transport, setTransport] = useState<'usb' | 'wifi'>('usb');
  const [dsp, setDsp] = useState<Record<string, boolean>>({
    hpf: true,
    rnnoise: true,
    gate: true,
    typing: false,
    limiter: true,
  });
  const [gainDb, setGainDb] = useState(6);
  const [pulseBoost, setPulseBoost] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const stateRef = useRef({ dsp, gainDb, pulseBoost, accent });
  stateRef.current = { dsp, gainDb, pulseBoost, accent };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let phase = 0;
    let w = 640;
    let h = 156;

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
        const { dsp: curDsp, gainDb: g, pulseBoost: boost, accent: col } = stateRef.current;
        ctx.clearRect(0, 0, w, h);
        phase += 0.085;

        const mid = h / 2;
        const amp = (16 + g * 2.2 + boost * 26) * (curDsp.limiter ? 0.86 : 1.15);
        const noiseAmp = curDsp.rnnoise ? 1.4 : 13.5;
        const lowRumble = curDsp.hpf ? 0 : 9.5;

        // Center calibration line
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, mid);
        ctx.lineTo(w, mid);
        ctx.stroke();

        // Real-time acoustic waveform
        ctx.beginPath();
        const steps = 96;
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          const x = t * w;
          const env = Math.sin(t * Math.PI);
          const voice =
            Math.sin(t * 16 + phase) * amp * 0.55 +
            Math.sin(t * 31 - phase * 1.4) * amp * 0.25;
          const rumble = Math.sin(t * 5 + phase * 0.4) * lowRumble;
          const hiss = (Math.sin(i * 19.7 + phase * 5) * 0.6 + Math.cos(i * 37.3 + phase * 7) * 0.4) * noiseAmp;
          const gated = curDsp.gate && env < 0.16 ? 0.12 : 1;
          let y = mid + (voice * env + rumble + hiss) * gated;
          if (curDsp.limiter) {
            y = Math.max(14, Math.min(h - 14, y));
          }
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.2;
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

  const toggleStage = (id: string) => {
    setDsp((prev) => {
      const next = !prev[id];
      soundEngine.playSwitch(next);
      return { ...prev, [id]: next };
    });
  };

  const triggerPad = (note: number) => {
    soundEngine.playSynthNote(note);
    setPulseBoost(1);
    window.setTimeout(() => setPulseBoost(0), 220);
  };

  const latencyMs = transport === 'usb' ? 2.4 : 7.8;

  return (
    <div className="space-y-6 border-y border-[var(--border-hairline)] py-7">
      {/* Top Broadcast Console Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          {(['usb', 'wifi'] as const).map((mode) => {
            const active = transport === mode;
            return (
              <button
                key={mode}
                type="button"
                onClick={() => {
                  setTransport(mode);
                  soundEngine.playSwitch(mode === 'usb');
                }}
                className="btn-tactile h-9 rounded-full border px-3.5 font-mono-tech text-[12px] font-medium"
                style={{
                  borderColor: active ? accent : 'var(--border-hairline)',
                  backgroundColor: active ? accent : 'transparent',
                  color: active ? '#07131D' : 'var(--fg-secondary)',
                }}
              >
                {mode === 'usb' ? 'USB ADB · 127.0.0.1:8080' : 'Wi-Fi UDP · Broadcast'}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-5 font-mono-tech text-[12px] tabular-nums">
          <span className="text-[var(--fg-secondary)]">
            48 kHz · 16-bit PCM · 12B Header
          </span>
          <span style={{ color: accent }}>
            ~<NumberFlow value={latencyMs} format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }} /> ms
          </span>
        </div>
      </div>

      {/* Live Oscilloscope Canvas */}
      <div className="relative overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-surface)]/55">
        <canvas ref={canvasRef} className="block h-[156px] w-full" aria-label="Live DSP oscilloscope simulation" />
        <span className="pointer-events-none absolute top-2.5 left-3 font-mono-tech text-[11px] text-[var(--fg-muted)]">
          {dsp.rnnoise ? 'RNNOISE ACTIVE · CLEAN FLOOR' : 'RAW CAPTURE · BACKGROUND NOISE AUDIBLE'}
        </span>
      </div>

      {/* 5-Stage Rust Broadcast DSP Patchbay */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[var(--fg-muted)]">
          <span>Rust WASAPI DSP Chain · Click modules to toggle live signal</span>
          <span>Gain +{gainDb} dB</span>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {DSP_STAGES.map((stage) => {
            const on = Boolean(dsp[stage.id]);
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => toggleStage(stage.id)}
                className="btn-tactile flex flex-col items-start gap-1 rounded-[12px] border p-3 text-left transition-colors"
                style={{
                  borderColor: on ? accent : 'var(--border-hairline)',
                  backgroundColor: on ? 'var(--accent-soft)' : 'transparent',
                }}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="font-mono-tech text-[12px] font-semibold text-[var(--fg-primary)]">
                    {stage.label}
                  </span>
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: on ? accent : 'var(--fg-muted)' }}
                  />
                </div>
                <span className="text-[11px] leading-snug text-[var(--fg-secondary)]">{stage.desc}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Gain + Dual-Route Soundboard Pads */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-hairline)] pt-5">
        <label className="flex items-center gap-3 font-mono-tech text-[12px] text-[var(--fg-secondary)]">
          <span>Software Gain</span>
          <input
            type="range"
            min={0}
            max={12}
            value={gainDb}
            onChange={(e) => setGainDb(Number(e.target.value))}
            className="w-28 accent-[var(--project-accent)]"
          />
        </label>

        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono-tech text-[11px] uppercase text-[var(--fg-muted)]">
            Dual-Route Soundboard
          </span>
          {SOUNDBOARD_PADS.map((pad) => (
            <button
              key={pad.key}
              type="button"
              onClick={() => triggerPad(pad.note)}
              className="btn-tactile inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border-hairline)] px-3 font-mono-tech text-[12px] text-[var(--fg-primary)] hover:border-[var(--project-accent)]"
            >
              <Volume2 size={12} style={{ color: accent }} />
              <span>[{pad.key}] {pad.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
