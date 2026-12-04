import { useState } from 'react';
import { SafeNumberFlow as NumberFlow } from '@/components/ui/SafeNumberFlow';
import { soundEngine } from '@/features/audio/sound-engine';

const STAGES = [
  {
    id: 'extract',
    label: '01 · Extract',
    title: 'BPS Web API JSON Harvest',
    note: 'Pulls paginated regional tables with schema validation and automatic retry backoff.',
    latencyMs: 310,
    rows: 1428,
  },
  {
    id: 'transform',
    label: '02 · Transform',
    title: 'Clean & Normalize Series',
    note: 'Coerces missing cells, aligns province keys, and computes year-over-year deltas.',
    latencyMs: 42,
    rows: 1428,
  },
  {
    id: 'serve',
    label: '03 · Static Publish',
    title: 'Zero-Backend Analytics',
    note: 'Writes compact JSON artifacts consumed directly by the static GitHub Pages dashboard.',
    latencyMs: 8,
    rows: 38,
  },
] as const;

const REGIONS = [
  { name: 'Jawa Barat', ipm: 74.24, growth: 5.0 },
  { name: 'DKI Jakarta', ipm: 83.55, growth: 4.96 },
  { name: 'Jawa Tengah', ipm: 73.39, growth: 4.98 },
  { name: 'Jawa Timur', ipm: 74.65, growth: 4.95 },
  { name: 'DI Yogyakarta', ipm: 81.07, growth: 5.07 },
  { name: 'Bali', ipm: 77.76, growth: 5.71 },
] as const;

export function BpsEtlWorld({ accent }: { accent: string }) {
  const [stageIdx, setStageIdx] = useState(2);
  const [metric, setMetric] = useState<'ipm' | 'growth'>('ipm');
  const stage = STAGES[stageIdx];

  return (
    <div className="space-y-6 border-y border-[var(--border-hairline)] py-7">
      {/* Interactive Pipeline Stepper */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {STAGES.map((st, idx) => {
            const active = idx === stageIdx;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => {
                  setStageIdx(idx);
                  soundEngine.playHoverTick(idx);
                }}
                className="btn-tactile h-9 rounded-full border px-3.5 font-mono-tech text-[12px]"
                style={{
                  borderColor: active ? accent : 'var(--border-hairline)',
                  backgroundColor: active ? accent : 'transparent',
                  color: active ? '#07131D' : 'var(--fg-secondary)',
                }}
              >
                {st.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-4 font-mono-tech text-[12px] tabular-nums">
          <span className="text-[var(--fg-secondary)]">
            Latency <strong className="text-[var(--fg-primary)]"><NumberFlow value={stage.latencyMs} /> ms</strong>
          </span>
          <span style={{ color: accent }}>
            <NumberFlow value={stage.rows} /> records
          </span>
        </div>
      </div>

      {/* Stage Receipt + Metric Switcher */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between gap-4 border-l-2 pl-4 lg:col-span-5" style={{ borderColor: accent }}>
          <div className="space-y-1.5">
            <div className="font-mono-tech text-[11px] uppercase tracking-[0.1em]" style={{ color: accent }}>
              {stage.title}
            </div>
            <p className="meta-sm text-[var(--fg-secondary)]">{stage.note}</p>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                setMetric('ipm');
                soundEngine.playSwitch(true);
              }}
              className="btn-tactile h-8 rounded-full border px-3 font-mono-tech text-[11px]"
              style={{
                borderColor: metric === 'ipm' ? accent : 'var(--border-hairline)',
                color: metric === 'ipm' ? accent : 'var(--fg-muted)',
              }}
            >
              HDI / IPM Index
            </button>
            <button
              type="button"
              onClick={() => {
                setMetric('growth');
                soundEngine.playSwitch(false);
              }}
              className="btn-tactile h-8 rounded-full border px-3 font-mono-tech text-[11px]"
              style={{
                borderColor: metric === 'growth' ? accent : 'var(--border-hairline)',
                color: metric === 'growth' ? accent : 'var(--fg-muted)',
              }}
            >
              GDP Growth %
            </button>
          </div>
        </div>

        {/* Regional Horizontal Hairline Bars */}
        <div className="space-y-2.5 lg:col-span-7">
          {REGIONS.map((r) => {
            const val = metric === 'ipm' ? r.ipm : r.growth;
            const pct = metric === 'ipm' ? Math.max(15, ((val - 68) / 18) * 100) : Math.max(18, (val / 6.5) * 100);
            const activePct = stageIdx === 0 ? pct * 0.45 : stageIdx === 1 ? pct * 0.78 : pct;
            return (
              <div key={r.name} className="grid grid-cols-[118px_1fr_64px] items-center gap-3 font-mono-tech text-[12px]">
                <span className="truncate text-[var(--fg-secondary)]">{r.name}</span>
                <div className="h-2 overflow-hidden rounded-full bg-[var(--border-hairline)]">
                  <div
                    className="h-full rounded-full transition-all duration-300 ease-out"
                    style={{
                      width: `${Math.min(100, activePct)}%`,
                      backgroundColor: accent,
                      opacity: stageIdx === 2 ? 0.95 : 0.6,
                    }}
                  />
                </div>
                <span className="text-right tabular-nums text-[var(--fg-primary)]">
                  <NumberFlow value={val} format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }} />
                  {metric === 'growth' ? '%' : ''}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
