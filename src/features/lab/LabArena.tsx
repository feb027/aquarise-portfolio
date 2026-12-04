import { KineticFieldCanvas } from './kinetic-canvas/KineticFieldCanvas';
import AimTrainer from './aim-trainer/AimTrainer';
import SynthPad from './synth-pad/SynthPad';
import TactileToys from './tactile-toys/TactileToys';

export interface LabModuleMeta {
  slug: string;
  title: string;
  summary: string;
  componentId: 'aim-trainer' | 'synth-pad' | 'tactile-toys';
  accent: string;
  controlsHint: string;
}

interface LabArenaProps {
  modules: LabModuleMeta[];
}

/**
 * Open, zero-loading playground: every interactive toy is mounted directly in a clean
 * hairline sequence so nothing hides behind tabs or loading spinners.
 */
export function LabArena({ modules }: LabArenaProps) {
  const byId = Object.fromEntries(modules.map((m) => [m.componentId, m])) as Partial<
    Record<LabModuleMeta['componentId'], LabModuleMeta>
  >;

  return (
    <div className="space-y-16">
      {/* 1. Instant Mouse-Reactive Physics Field */}
      <KineticFieldCanvas />

      {/* 2. Precision Arena: FPS Gridshot + osu! Approach */}
      <section aria-label="FPS and osu! aim trainer" className="space-y-5">
        <div className="flex flex-col justify-between gap-2 border-b border-[var(--border-hairline)] pb-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="page-heading text-[var(--fg-primary)]">
              {byId['aim-trainer']?.title ?? 'Precision Aim & osu! Arena'}
            </h2>
            <p className="mt-1 meta-sm text-[var(--fg-secondary)]">
              {byId['aim-trainer']?.summary ?? 'Dual-mode FPS Gridshot and osu! approach timing trainer.'}
            </p>
          </div>
          <span className="font-mono-tech text-[12px] text-[var(--fg-muted)]">
            {byId['aim-trainer']?.controlsHint ?? 'Click targets · Switch FPS / osu!'}
          </span>
        </div>
        <AimTrainer />
      </section>

      {/* 3. Pentatonic Synth Pad */}
      <section aria-label="Web Audio pentatonic synth pad" className="space-y-5">
        <div className="flex flex-col justify-between gap-2 border-b border-[var(--border-hairline)] pb-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="page-heading text-[var(--fg-primary)]">
              {byId['synth-pad']?.title ?? 'Pentatonic Synth Pad'}
            </h2>
            <p className="mt-1 meta-sm text-[var(--fg-secondary)]">
              {byId['synth-pad']?.summary ?? 'Zero-MP3 harmonic synth synthesized live in the browser.'}
            </p>
          </div>
          <span className="font-mono-tech text-[12px] text-[var(--fg-muted)]">
            {byId['synth-pad']?.controlsHint ?? 'Tap pads or press A S D F G H J K'}
          </span>
        </div>
        <SynthPad />
      </section>

      {/* 4. Tactile Switches & CS2 eDPI Tuner */}
      <section aria-label="Tactile switches and eDPI tuner" className="space-y-5">
        <div className="flex flex-col justify-between gap-2 border-b border-[var(--border-hairline)] pb-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="page-heading text-[var(--fg-primary)]">
              {byId['tactile-toys']?.title ?? 'Tactile Switchboard & CS2 eDPI'}
            </h2>
            <p className="mt-1 meta-sm text-[var(--fg-secondary)]">
              {byId['tactile-toys']?.summary ?? 'Mechanical switches, spring detent, and sensitivity converter.'}
            </p>
          </div>
          <span className="font-mono-tech text-[12px] text-[var(--fg-muted)]">
            {byId['tactile-toys']?.controlsHint ?? 'Toggle switches · Tune DPI & sens'}
          </span>
        </div>
        <TactileToys />
      </section>
    </div>
  );
}
