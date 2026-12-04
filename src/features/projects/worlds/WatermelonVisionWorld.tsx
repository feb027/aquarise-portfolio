import { useState } from 'react';
import { ScanLine, Volume2 } from 'lucide-react';
import { SafeNumberFlow as NumberFlow } from '@/components/ui/SafeNumberFlow';
import { soundEngine } from '@/features/audio/sound-engine';

const SAMPLES = [
  {
    id: 'ripe',
    label: 'Peak Ripe',
    score: 94,
    fieldSpot: 'Creamy yellow',
    webbing: 'Balanced sugar scars',
    verdict: 'Sweet & crisp · Recommended pick',
    toneNote: 2,
  },
  {
    id: 'unripe',
    label: 'Underripe',
    score: 41,
    fieldSpot: 'Pale white-green',
    webbing: 'Minimal',
    verdict: 'Low Brix · Wait 4 to 6 days',
    toneNote: 7,
  },
  {
    id: 'overripe',
    label: 'Overripe',
    score: 68,
    fieldSpot: 'Deep orange',
    webbing: 'Heavy',
    verdict: 'Mealy texture risk · Consume soon',
    toneNote: 0,
  },
] as const;

export function WatermelonVisionWorld({ accent }: { accent: string }) {
  const [sampleIdx, setSampleIdx] = useState(0);
  const [scanning, setScanning] = useState(false);

  const cur = SAMPLES[sampleIdx];

  const selectSample = (idx: number) => {
    setSampleIdx(idx);
    setScanning(true);
    soundEngine.playHoverTick(idx);
    window.setTimeout(() => setScanning(false), 380);
  };

  return (
    <div className="space-y-6 border-y border-[var(--border-hairline)] py-7">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        {/* Visual AI Vision Scanner Ring */}
        <div className="flex flex-col items-center gap-4 lg:col-span-5">
          <div className="relative flex h-48 w-48 items-center justify-center overflow-hidden rounded-[20px] border border-[var(--border-strong)] bg-[#0C1418]">
            <svg viewBox="0 0 180 180" className="h-40 w-40" fill="none" aria-hidden="true">
              {/* Stylized melon contour + stripes */}
              <ellipse cx="90" cy="92" rx="56" ry="48" fill="#123026" stroke={accent} strokeWidth="1.6" />
              <path d="M58 52 C68 78 68 106 58 132" stroke="#1E5442" strokeWidth="5" strokeLinecap="round" />
              <path d="M90 44 C94 76 94 108 90 140" stroke="#1E5442" strokeWidth="6" strokeLinecap="round" />
              <path d="M122 52 C112 78 112 106 122 132" stroke="#1E5442" strokeWidth="5" strokeLinecap="round" />
              {/* Field spot indicator */}
              <ellipse
                cx="112"
                cy="112"
                rx="14"
                ry="10"
                fill={sampleIdx === 0 ? '#EAB308' : sampleIdx === 1 ? '#94A3B8' : '#EA580C'}
                fillOpacity="0.65"
              />
              {/* Detection corner brackets */}
              <path d="M24 44 V28 H40 M140 28 H156 V44 M24 136 V152 H40 M140 152 H156 V136" stroke={accent} strokeWidth="1.8" />
            </svg>

            {scanning && (
              <div
                className="pointer-events-none absolute inset-x-2 h-[2px]"
                style={{
                  backgroundColor: accent,
                  boxShadow: `0 0 14px ${accent}`,
                  animation: 'curtain-scan-sweep 340ms ease-in-out infinite alternate',
                }}
              />
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playSynthNote(cur.toneNote);
              setScanning(true);
              window.setTimeout(() => setScanning(false), 320);
            }}
            className="btn-tactile inline-flex h-9 items-center gap-2 rounded-full border border-[var(--border-hairline)] px-4 font-mono-tech text-[12px] text-[var(--fg-primary)] hover:border-[var(--project-accent)]"
          >
            <Volume2 size={13} style={{ color: accent }} />
            <span>Acoustic thump preview</span>
          </button>
        </div>

        {/* Ripeness Readout & Sample Switcher */}
        <div className="space-y-5 lg:col-span-7">
          <div className="flex flex-wrap gap-1.5">
            {SAMPLES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => selectSample(idx)}
                className="btn-tactile inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 meta-sm font-medium"
                style={{
                  borderColor: sampleIdx === idx ? accent : 'var(--border-hairline)',
                  backgroundColor: sampleIdx === idx ? accent : 'transparent',
                  color: sampleIdx === idx ? '#07131D' : 'var(--fg-secondary)',
                }}
              >
                <ScanLine size={12} />
                <span>{s.label}</span>
              </button>
            ))}
          </div>

          <div className="flex items-baseline gap-3">
            <span className="font-mono-tech text-[42px] font-semibold leading-none tabular-nums text-[var(--fg-primary)]">
              <NumberFlow value={cur.score} />
            </span>
            <span className="font-mono-tech text-[14px]" style={{ color: accent }}>
              / 100 Ripeness Index
            </span>
          </div>

          <dl className="grid grid-cols-1 gap-3 border-t border-[var(--border-hairline)] pt-4 sm:grid-cols-2 font-mono-tech text-[12px]">
            <div>
              <dt className="text-[var(--fg-muted)]">Field Spot</dt>
              <dd className="mt-0.5 text-[var(--fg-primary)]">{cur.fieldSpot}</dd>
            </div>
            <div>
              <dt className="text-[var(--fg-muted)]">Sugar Webbing</dt>
              <dd className="mt-0.5 text-[var(--fg-primary)]">{cur.webbing}</dd>
            </div>
          </dl>

          <p className="border-l-2 pl-3.5 meta-sm text-[var(--fg-secondary)]" style={{ borderColor: accent }}>
            {cur.verdict}
          </p>
        </div>
      </div>
    </div>
  );
}
