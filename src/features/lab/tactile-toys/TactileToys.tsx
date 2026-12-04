import { useState } from 'react';
import { SafeNumberFlow as NumberFlow } from '@/components/ui/SafeNumberFlow';
import { LazyMotion, m } from 'motion/react';
import { loadMotionFeatures } from '@/lib/motion-features';
import { soundEngine } from '@/features/audio/sound-engine';
import { PROFILE } from '@/data/profile';

const SPRING_PRESETS = [
  { id: 'critical', label: 'Critically damped', stiffness: 360, damping: 34, bounce: 0 },
  { id: 'snappy', label: 'Tactile snappy', stiffness: 520, damping: 28, bounce: 0.12 },
  { id: 'playful', label: 'Elastic bounce', stiffness: 300, damping: 14, bounce: 0.42 },
] as const;

export default function TactileToys() {
  const [dpi, setDpi] = useState<number>(PROFILE.gaming.cs2Config.dpi);
  const [sens, setSens] = useState<number>(PROFILE.gaming.cs2Config.sens);
  const [switches, setSwitches] = useState<boolean[]>([true, false, true, false]);
  const [presetId, setPresetId] = useState<(typeof SPRING_PRESETS)[number]['id']>('critical');
  const [springSide, setSpringSide] = useState<boolean>(false);

  const edpi = Math.round(dpi * sens);
  const cm360 = Math.round((41563.6 / Math.max(edpi, 100)) * 10) / 10;
  const activePreset = SPRING_PRESETS.find((p) => p.id === presetId) ?? SPRING_PRESETS[0];

  const toggleSwitchAt = (idx: number) => {
    setSwitches((prev) => {
      const next = [...prev];
      next[idx] = !next[idx];
      soundEngine.playSwitch(next[idx]);
      return next;
    });
  };

  return (
    <LazyMotion features={loadMotionFeatures} strict>
      <div className="divide-y divide-[var(--border-hairline)] rounded-[16px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
        {/* 1. eDPI / Mouse Sensitivity Calculator (Pre-seeded with Feb's CS2 config) */}
        <div className="p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-[16px] font-semibold tracking-[-0.015em] text-[var(--fg-primary)]">
              CS2 eDPI & sensitivity tuner
            </h3>
            <div className="flex items-center gap-4 font-mono-tech meta-sm tabular-nums">
              <span className="text-[var(--fg-secondary)]">
                eDPI <strong className="text-[var(--fg-primary)]"><NumberFlow value={edpi} /></strong>
              </span>
              <span className="text-[var(--fg-secondary)]">
                cm/360 <strong className="text-[var(--accent)]"><NumberFlow value={cm360} /></strong>
              </span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="space-y-1.5">
              <div className="flex justify-between meta-sm text-[var(--fg-secondary)]">
                <span>Mouse DPI</span>
                <span className="font-mono-tech text-[var(--fg-primary)]">{dpi}</span>
              </div>
              <input
                type="range"
                min={400}
                max={3200}
                step={50}
                value={dpi}
                onChange={(e) => {
                  setDpi(Number(e.target.value));
                  soundEngine.playHoverTick(1);
                }}
                className="w-full accent-[var(--accent)]"
              />
            </label>

            <label className="space-y-1.5">
              <div className="flex justify-between meta-sm text-[var(--fg-secondary)]">
                <span>In-game sensitivity</span>
                <span className="font-mono-tech text-[var(--fg-primary)]">{sens.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.3}
                max={4.5}
                step={0.01}
                value={sens}
                onChange={(e) => {
                  setSens(Number(e.target.value));
                  soundEngine.playHoverTick(3);
                }}
                className="w-full accent-[var(--accent)]"
              />
            </label>
          </div>
        </div>

        {/* 2. Mechanical Switch Board */}
        <div className="p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[16px] font-semibold tracking-[-0.015em] text-[var(--fg-primary)]">
              Mechanical switch bank
            </h3>
            <span className="meta-sm text-[var(--fg-muted)]">Pointer-down Web Audio feedback</span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {['Raw Input', '128-Tick', 'Low Latency', 'Audio Tick'].map((label, idx) => {
              const on = switches[idx];
              return (
                <button
                  key={label}
                  type="button"
                  role="switch"
                  aria-checked={on}
                  onPointerDown={() => toggleSwitchAt(idx)}
                  className="btn-tactile flex items-center justify-between rounded-[12px] border px-3.5 py-3 text-left"
                  style={{
                    borderColor: on ? 'var(--accent)' : 'var(--border-hairline)',
                    backgroundColor: on ? 'var(--accent-soft)' : 'var(--bg-surface)',
                  }}
                >
                  <span className="meta-sm font-medium text-[var(--fg-primary)]">{label}</span>
                  <span
                    className="h-2.5 w-2.5 rounded-full transition-colors duration-150"
                    style={{ backgroundColor: on ? 'var(--accent)' : 'var(--border-strong)' }}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Spring Physics Curve Tester */}
        <div className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-[16px] font-semibold tracking-[-0.015em] text-[var(--fg-primary)]">
              Spring damping comparator
            </h3>
            <div className="inline-flex rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1">
              {SPRING_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setPresetId(p.id);
                    setSpringSide((s) => !s);
                    soundEngine.playHoverTick(2);
                  }}
                  className={`rounded-full px-3 py-1 meta-sm font-medium transition-colors duration-150 ${
                    presetId === p.id
                      ? 'bg-[var(--bg-surface-elevated)] text-[var(--fg-primary)]'
                      : 'text-[var(--fg-secondary)] hover:text-[var(--fg-primary)]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setSpringSide((s) => !s);
              soundEngine.playLockIn();
            }}
            className="mt-4 flex h-14 w-full items-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1.5"
            aria-label="Trigger spring motion comparison"
          >
            <m.div
              className="flex h-11 w-28 items-center justify-center rounded-full meta-sm font-medium"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }}
              animate={{ x: springSide ? 140 : 0 }}
              transition={{
                type: 'spring',
                stiffness: activePreset.stiffness,
                damping: activePreset.damping,
              }}
            >
              Tap to fire
            </m.div>
          </button>
        </div>
      </div>
    </LazyMotion>
  );
}
