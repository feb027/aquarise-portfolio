import { useState } from 'react';
import { SafeNumberFlow as NumberFlow } from '@/components/ui/SafeNumberFlow';
import { soundEngine } from '@/features/audio/sound-engine';

const SAMPLES = [
  {
    id: 'sarcastic-traffic',
    label: 'Sample 01 · Sarcastic',
    verdict: 'SARCASTIC',
    prob: 0.93,
    tokens: [
      { word: 'Wah', w: 0.42 },
      { word: 'keren', w: 0.89 },
      { word: 'banget', w: 0.65 },
      { word: 'macet', w: 0.94 },
      { word: '3', w: 0.31 },
      { word: 'jam', w: 0.54 },
      { word: 'biar', w: 0.25 },
      { word: 'hemat', w: 0.72 },
      { word: 'bensin.', w: 0.48 },
    ],
  },
  {
    id: 'sincere-review',
    label: 'Sample 02 · Non-Sarcastic',
    verdict: 'LITERAL',
    prob: 0.11,
    tokens: [
      { word: 'Pelayanan', w: 0.34 },
      { word: 'bengkelnya', w: 0.28 },
      { word: 'cepat', w: 0.62 },
      { word: 'dan', w: 0.12 },
      { word: 'hasil', w: 0.36 },
      { word: 'diagnosanya', w: 0.44 },
      { word: 'jelas.', w: 0.58 },
    ],
  },
  {
    id: 'sarcastic-server',
    label: 'Sample 03 · Irony',
    verdict: 'SARCASTIC',
    prob: 0.87,
    tokens: [
      { word: 'Mantap', w: 0.84 },
      { word: 'server', w: 0.56 },
      { word: 'down', w: 0.96 },
      { word: 'pas', w: 0.24 },
      { word: 'deadline', w: 0.88 },
      { word: 'biar', w: 0.29 },
      { word: 'tidur', w: 0.45 },
      { word: 'tenang.', w: 0.61 },
    ],
  },
] as const;

export function SarcasmAttentionWorld({ accent }: { accent: string }) {
  const [idx, setIdx] = useState(0);
  const [hoveredWord, setHoveredWord] = useState<number | null>(null);
  const sample = SAMPLES[idx];

  return (
    <div className="space-y-6 border-y border-[var(--border-hairline)] py-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {SAMPLES.map((s, i) => {
            const active = i === idx;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setIdx(i);
                  setHoveredWord(null);
                  soundEngine.playHoverTick(i);
                }}
                className="btn-tactile h-9 rounded-full border px-3.5 font-mono-tech text-[12px]"
                style={{
                  borderColor: active ? accent : 'var(--border-hairline)',
                  backgroundColor: active ? accent : 'transparent',
                  color: active ? '#07131D' : 'var(--fg-secondary)',
                }}
              >
                {s.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 font-mono-tech text-[12px] tabular-nums">
          <span className="text-[var(--fg-muted)]">{sample.verdict}</span>
          <span className="font-semibold" style={{ color: accent }}>
            p = <NumberFlow value={sample.prob} format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }} />
          </span>
        </div>
      </div>

      {/* Token Self-Attention Heat Strip */}
      <div className="flex flex-wrap gap-2 py-2">
        {sample.tokens.map((tok, tIdx) => {
          const isHot = tok.w >= 0.7;
          const isFocused = hoveredWord === tIdx;
          return (
            <button
              key={`${sample.id}-${tIdx}`}
              type="button"
              onMouseEnter={() => {
                setHoveredWord(tIdx);
                soundEngine.playHoverTick(tIdx % 5);
              }}
              onMouseLeave={() => setHoveredWord(null)}
              className="relative flex flex-col items-start rounded-[10px] border px-3 py-2 text-left transition-transform duration-150 hover:-translate-y-0.5"
              style={{
                borderColor: isFocused || isHot ? accent : 'var(--border-hairline)',
                backgroundColor: `color-mix(in srgb, ${accent} ${Math.round(tok.w * 28)}%, transparent)`,
              }}
            >
              <span className="text-[16px] font-medium text-[var(--fg-primary)]">{tok.word}</span>
              <span className="mt-1 font-mono-tech text-[10px] tabular-nums text-[var(--fg-muted)]">
                α {tok.w.toFixed(2)}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[11px] text-[var(--fg-muted)]">
        <span>Backbone: XLM-RoBERTa · Seed-locked PyTorch reproduction</span>
        <span>Hover any Indonesian token to inspect attention weight α</span>
      </div>
    </div>
  );
}
