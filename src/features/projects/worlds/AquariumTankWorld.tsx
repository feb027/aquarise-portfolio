import { useEffect, useRef, useState } from 'react';
import { SafeNumberFlow as NumberFlow } from '@/components/ui/SafeNumberFlow';

export function AquariumTankWorld({ accent }: { accent: string }) {
  const [ph, setPh] = useState(7.1);
  const [tempC, setTempC] = useState(26.2);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const refState = useRef({ ph, tempC, accent });
  refState.current = { ph, tempC, accent };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let t = 0;
    let w = 640;
    let h = 168;

    const bubbles = Array.from({ length: 18 }, () => ({
      x: Math.random() * 640,
      y: 40 + Math.random() * 128,
      r: 1.5 + Math.random() * 3.2,
      vy: 0.35 + Math.random() * 0.65,
    }));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(260, Math.floor(rect.width));
      h = Math.max(150, Math.floor(rect.height));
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
        const { ph: curPh, tempC: curTemp, accent: col } = refState.current;
        t += 0.032;
        ctx.clearRect(0, 0, w, h);

        const isOptimal = curPh >= 6.6 && curPh <= 7.6 && curTemp >= 24 && curTemp <= 28;
        const waterFill = isOptimal ? 'rgba(6, 182, 212, 0.14)' : 'rgba(245, 158, 11, 0.15)';
        const surfaceY = 38;

        // Animated water body
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += 12) {
          const wy = surfaceY + Math.sin(x * 0.02 + t) * 4.5 + Math.cos(x * 0.038 - t * 1.3) * 2;
          ctx.lineTo(x, wy);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fillStyle = waterFill;
        ctx.fill();

        // Crisp surface highlight stroke
        ctx.beginPath();
        for (let x = 0; x <= w; x += 12) {
          const wy = surfaceY + Math.sin(x * 0.02 + t) * 4.5 + Math.cos(x * 0.038 - t * 1.3) * 2;
          if (x === 0) ctx.moveTo(x, wy);
          else ctx.lineTo(x, wy);
        }
        ctx.strokeStyle = isOptimal ? col : '#F59E0B';
        ctx.lineWidth = 1.8;
        ctx.stroke();

        // Rising oxygen bubbles
        for (let i = 0; i < bubbles.length; i++) {
          const b = bubbles[i];
          b.y -= b.vy * (curTemp / 25);
          if (b.y < surfaceY + 6) {
            b.y = h - 4;
            b.x = Math.random() * w;
          }
          ctx.beginPath();
          ctx.arc(b.x + Math.sin(t + i) * 2.5, b.y, b.r, 0, Math.PI * 2);
          ctx.strokeStyle = isOptimal ? col : '#F59E0B';
          ctx.globalAlpha = 0.45;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      raf = window.requestAnimationFrame(draw);
    };

    raf = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  const optimal = ph >= 6.6 && ph <= 7.6 && tempC >= 24 && tempC <= 28;
  const aiNote = optimal
    ? 'Optimal freshwater balance · MQTT telemetry nominal, pump & heater idle.'
    : ph < 6.6
      ? 'Acidic drift detected (pH < 6.6) · GenAI advises 20% water change & buffer check.'
      : ph > 7.6
        ? 'Alkaline spike (pH > 7.6) · Check substrate mineral leaching.'
        : tempC > 28
          ? 'Thermal warning (>28°C) · Activating cooling fan relay via ESP32.'
          : 'Low temperature (<24°C) · Engaging aquarium heater loop.';

  return (
    <div className="space-y-5 border-y border-[var(--border-hairline)] py-7">
      <div className="relative overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-surface)]/45">
        <canvas ref={canvasRef} className="block h-[168px] w-full" aria-label="Live smart aquarium water simulation" />
        <div className="pointer-events-none absolute top-2.5 right-3 left-3 flex items-center justify-between font-mono-tech text-[11px]">
          <span style={{ color: optimal ? accent : '#F59E0B' }}>
            MQTT · {optimal ? 'WATER OPTIMAL' : 'ADVISORY ALERT'}
          </span>
          <span className="tabular-nums text-[var(--fg-secondary)]">
            pH <NumberFlow value={ph} format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }} /> ·{' '}
            <NumberFlow value={tempC} format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }} />°C
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 font-mono-tech text-[12px] text-[var(--fg-secondary)]">
        <label className="flex flex-col gap-1.5">
          <span>Water pH ({ph.toFixed(1)})</span>
          <input
            type="range"
            min={5.5}
            max={8.5}
            step={0.1}
            value={ph}
            onChange={(e) => setPh(Number(e.target.value))}
            className="w-full accent-[var(--project-accent)]"
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span>Temperature ({tempC.toFixed(1)} °C)</span>
          <input
            type="range"
            min={20}
            max={32}
            step={0.2}
            value={tempC}
            onChange={(e) => setTempC(Number(e.target.value))}
            className="w-full accent-[var(--project-accent)]"
          />
        </label>
      </div>

      <p className="border-l-2 pl-3.5 meta-sm text-[var(--fg-secondary)]" style={{ borderColor: optimal ? accent : '#F59E0B' }}>
        {aiNote}
      </p>
    </div>
  );
}
