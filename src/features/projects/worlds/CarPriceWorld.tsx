import { useState } from 'react';
import { SafeNumberFlow as NumberFlow } from '@/components/ui/SafeNumberFlow';
import { soundEngine } from '@/features/audio/sound-engine';

const TRANSMISSIONS = [
  { id: 'at', label: 'Automatic (AT)', bonus: 14 },
  { id: 'mt', label: 'Manual (MT)', bonus: 0 },
] as const;

export function CarPriceWorld({ accent }: { accent: string }) {
  const [year, setYear] = useState(2020);
  const [mileageK, setMileageK] = useState(48);
  const [trans, setTrans] = useState<'at' | 'mt'>('at');

  // Lightweight deterministic CRISP-DM regression estimator (in million IDR)
  const age = Math.max(0, 2026 - year);
  const transBonus = trans === 'at' ? 14 : 0;
  const rawPriceM = Math.max(68, Math.round(285 - age * 16.5 - mileageK * 0.42 + transBonus));
  const rangeLow = Math.max(58, rawPriceM - 9);
  const rangeHigh = rawPriceM + 9;

  return (
    <div className="space-y-6 border-y border-[var(--border-hairline)] py-7">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Controls */}
        <div className="space-y-5 lg:col-span-7">
          <div className="flex flex-wrap gap-1.5">
            {TRANSMISSIONS.map((t, idx) => {
              const active = trans === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTrans(t.id);
                    soundEngine.playHoverTick(idx);
                  }}
                  className="btn-tactile h-9 rounded-full border px-3.5 font-mono-tech text-[12px]"
                  style={{
                    borderColor: active ? accent : 'var(--border-hairline)',
                    backgroundColor: active ? accent : 'transparent',
                    color: active ? '#07131D' : 'var(--fg-secondary)',
                  }}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          <label className="block space-y-2 font-mono-tech text-[12px]">
            <div className="flex items-center justify-between text-[var(--fg-secondary)]">
              <span>Manufacture Year</span>
              <span className="tabular-nums text-[var(--fg-primary)]">{year}</span>
            </div>
            <input
              type="range"
              min={2013}
              max={2025}
              step={1}
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="w-full accent-[var(--project-accent)]"
            />
          </label>

          <label className="block space-y-2 font-mono-tech text-[12px]">
            <div className="flex items-center justify-between text-[var(--fg-secondary)]">
              <span>Odometer Reading</span>
              <span className="tabular-nums text-[var(--fg-primary)]">{mileageK},000 km</span>
            </div>
            <input
              type="range"
              min={5}
              max={180}
              step={5}
              value={mileageK}
              onChange={(e) => setMileageK(Number(e.target.value))}
              className="w-full accent-[var(--project-accent)]"
            />
          </label>
        </div>

        {/* Live FastAPI Estimate Output */}
        <div className="flex flex-col justify-between border-t border-[var(--border-hairline)] pt-5 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-7">
          <div className="space-y-1">
            <div className="font-mono-tech text-[11px] uppercase tracking-[0.1em]" style={{ color: accent }}>
              CRISP-DM RESALE ESTIMATE
            </div>
            <div className="font-mono-tech text-[clamp(2rem,3.6vw,2.75rem)] font-semibold tracking-[-0.03em] tabular-nums text-[var(--fg-primary)]">
              Rp <NumberFlow value={rawPriceM} /> <span className="text-[16px] font-normal text-[var(--fg-muted)]">Jt</span>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-[var(--border-hairline)] pt-3 font-mono-tech text-[12px] tabular-nums text-[var(--fg-secondary)]">
            <span>Confidence band</span>
            <span className="text-[var(--fg-primary)]">
              Rp {rangeLow}–{rangeHigh} Jt
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
