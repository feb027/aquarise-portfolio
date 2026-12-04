import { useState } from 'react';
import { soundEngine } from '@/features/audio/sound-engine';

const GRADES = [
  { grade: 0, label: 'Grade 0 · No DR', conf: '96.4%', laplacian: 68.4, roi: '82%', hotspot: 0.12 },
  { grade: 1, label: 'Grade 1 · Mild', conf: '89.1%', laplacian: 54.2, roi: '79%', hotspot: 0.38 },
  { grade: 2, label: 'Grade 2 · Moderate', conf: '92.8%', laplacian: 48.7, roi: '84%', hotspot: 0.68 },
  { grade: 3, label: 'Grade 3 · Severe', conf: '91.5%', laplacian: 41.3, roi: '77%', hotspot: 0.86 },
  { grade: 4, label: 'Grade 4 · Proliferative', conf: '94.2%', laplacian: 39.8, roi: '81%', hotspot: 1.0 },
] as const;

export function OpticalLensWorld({ accent }: { accent: string }) {
  const [split, setSplit] = useState(56);
  const [gradeIdx, setGradeIdx] = useState(2);

  const sample = GRADES[gradeIdx];

  return (
    <div className="space-y-6 border-y border-[var(--border-hairline)] py-7">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        {/* Left: Braun-inspired Split-Wipe Fundus vs Grad-CAM++ Lens */}
        <div className="flex flex-col items-center gap-4 lg:col-span-5">
          <div className="relative h-56 w-56 overflow-hidden rounded-full border border-[var(--border-strong)] bg-[#0C1016]">
            {/* Raw Fundus optical disc & vessels (left side) */}
            <svg viewBox="0 0 220 220" className="absolute inset-0 h-full w-full" fill="none" aria-hidden="true">
              <circle cx="110" cy="110" r="102" fill="#18212E" />
              <circle cx="76" cy="112" r="20" fill="#2A3B52" />
              <path d="M76 112 Q112 72 178 66" stroke="#3E5676" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M76 112 Q116 146 182 152" stroke="#3E5676" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M76 112 Q132 108 192 104" stroke="#3E5676" strokeWidth="1.6" strokeLinecap="round" />
              <circle cx="144" cy="96" r="5" fill="#4E6A8E" />
              <circle cx="158" cy="126" r="4" fill="#4E6A8E" />
            </svg>

            {/* Clipped Grad-CAM++ Activation Layer */}
            <div
              className="absolute inset-0"
              style={{ clipPath: `inset(0 0 0 ${split}%)` }}
            >
              <div
                className="h-full w-full"
                style={{
                  background: `radial-gradient(circle at 68% 46%, ${accent} 0%, rgba(56,189,248,${sample.hotspot * 0.65}) 28%, transparent 66%)`,
                }}
              />
            </div>

            {/* Split vertical ruler line */}
            <div
              className="pointer-events-none absolute inset-y-0 w-[1.5px] bg-white/80"
              style={{ left: `${split}%` }}
            />
          </div>

          <div className="flex w-full max-w-[240px] items-center gap-3 font-mono-tech text-[11px] text-[var(--fg-muted)]">
            <span>RAW</span>
            <input
              type="range"
              min={0}
              max={100}
              value={split}
              onChange={(e) => setSplit(Number(e.target.value))}
              aria-label="Grad-CAM++ split percentage"
              className="flex-1 accent-[var(--project-accent)]"
            />
            <span style={{ color: accent }}>CAM++</span>
          </div>
        </div>

        {/* Right: Tactile 0..4 Severity Ruler & OpenCV Quality Gate */}
        <div className="space-y-6 lg:col-span-7">
          <div className="space-y-2.5">
            <div className="font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[var(--fg-muted)]">
              APTOS 2019 Ordinal Severity Ruler (ConvNeXt-V2-Tiny ONNX)
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {GRADES.map((g, idx) => {
                const active = idx === gradeIdx;
                return (
                  <button
                    key={g.grade}
                    type="button"
                    onClick={() => {
                      setGradeIdx(idx);
                      soundEngine.playHoverTick(idx);
                    }}
                    className="btn-tactile flex h-11 flex-col items-center justify-center rounded-[10px] border font-mono-tech text-[13px] font-semibold"
                    style={{
                      borderColor: active ? accent : 'var(--border-hairline)',
                      backgroundColor: active ? accent : 'transparent',
                      color: active ? '#07131D' : 'var(--fg-secondary)',
                    }}
                  >
                    G{g.grade}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-[17px] font-semibold text-[var(--fg-primary)]">{sample.label}</span>
              <span className="font-mono-tech meta-sm" style={{ color: accent }}>
                Confidence {sample.conf}
              </span>
            </div>
          </div>

          {/* OpenCV Quality Gate & Real Ablation Metrics */}
          <div className="grid grid-cols-2 gap-4 border-t border-[var(--border-hairline)] pt-5 font-mono-tech sm:grid-cols-4">
            <div>
              <div className="text-[18px] font-semibold text-[var(--fg-primary)]">0.9228</div>
              <div className="text-[11px] text-[var(--fg-muted)]">Held-Out QWK</div>
            </div>
            <div>
              <div className="text-[18px] font-semibold text-[var(--fg-primary)]">0.9864</div>
              <div className="text-[11px] text-[var(--fg-muted)]">Referable AUROC</div>
            </div>
            <div>
              <div className="text-[18px] font-semibold text-[var(--fg-primary)]">{sample.laplacian}</div>
              <div className="text-[11px] text-[var(--fg-muted)]">Laplacian (&gt;25)</div>
            </div>
            <div>
              <div className="text-[18px] font-semibold text-[var(--fg-primary)]">{sample.roi}</div>
              <div className="text-[11px] text-[var(--fg-muted)]">Fundus ROI</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
