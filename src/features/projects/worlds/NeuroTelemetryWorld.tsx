import { useEffect, useRef, useState } from 'react';
import { SafeNumberFlow as NumberFlow } from '@/components/ui/SafeNumberFlow';
import { soundEngine } from '@/features/audio/sound-engine';

type PvtPhase = 'idle' | 'waiting' | 'go' | 'result' | 'early';

export function NeuroTelemetryWorld({ accent }: { accent: string }) {
  const [phase, setPhase] = useState<PvtPhase>('idle');
  const [lastRt, setLastRt] = useState<number>(240);
  const startTsRef = useRef<number>(0);
  const waitTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (waitTimerRef.current) window.clearTimeout(waitTimerRef.current);
    };
  }, []);

  const beginTest = () => {
    if (waitTimerRef.current) window.clearTimeout(waitTimerRef.current);
    setPhase('waiting');
    soundEngine.playSwitch(true);
    const delay = 1100 + Math.floor(Math.random() * 1700);
    waitTimerRef.current = window.setTimeout(() => {
      startTsRef.current = performance.now();
      setPhase('go');
      soundEngine.playHitConfirm(1, true);
    }, delay);
  };

  const handlePadPress = () => {
    if (phase === 'idle' || phase === 'result' || phase === 'early') {
      beginTest();
      return;
    }
    if (phase === 'waiting') {
      if (waitTimerRef.current) window.clearTimeout(waitTimerRef.current);
      setPhase('early');
      soundEngine.playMiss();
      return;
    }
    if (phase === 'go') {
      const rt = Math.max(120, Math.round(performance.now() - startTsRef.current));
      setLastRt(rt);
      setPhase('result');
      soundEngine.playHitConfirm(5, true);
    }
  };

  // Real kinematics from CogniPulse README: 100 km/h = 27.78 m/s
  const reactionMeters = Number(((lastRt / 1000) * 27.78).toFixed(1));
  const statusLabel =
    lastRt <= 310 ? 'FIT FOR SOLO DUTY' : lastRt <= 430 ? 'CO-DRIVER ADVISED' : 'HIGH MICROSLEEP RISK';

  return (
    <div className="space-y-6 border-y border-[var(--border-hairline)] py-7">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Live 1-Tap NASA PVT Reaction Pad */}
        <div className="lg:col-span-6">
          <button
            type="button"
            onPointerDown={handlePadPress}
            className="btn-tactile flex h-[196px] w-full flex-col items-center justify-center gap-2 rounded-[16px] border px-5 text-center transition-colors"
            style={{
              borderColor: phase === 'go' ? accent : 'var(--border-strong)',
              backgroundColor:
                phase === 'go'
                  ? accent
                  : phase === 'waiting'
                    ? 'var(--accent-soft)'
                    : 'var(--bg-surface)',
              color: phase === 'go' ? '#07131D' : 'var(--fg-primary)',
            }}
          >
            <span className="font-mono-tech text-[12px] uppercase tracking-[0.12em] opacity-80">
              {phase === 'idle' && 'NASA Dinges-Basner PVT Micro-Test'}
              {phase === 'waiting' && 'Hold steady · Wait for signal...'}
              {phase === 'go' && 'SIGNAL ACTIVE'}
              {phase === 'early' && 'False start · Too early'}
              {phase === 'result' && statusLabel}
            </span>
            <span className="text-[22px] font-semibold tracking-[-0.025em]">
              {phase === 'idle' && 'Tap to test your reaction time'}
              {phase === 'waiting' && 'Waiting...'}
              {phase === 'go' && 'TAP NOW!'}
              {phase === 'early' && 'Tap to retry'}
              {phase === 'result' && `${lastRt} ms · Tap to re-test`}
            </span>
          </button>
        </div>

        {/* Right: Real-Time Highway 100 km/h Braking Distance Visualizer */}
        <div className="flex flex-col justify-between space-y-5 lg:col-span-6">
          <div className="flex items-baseline justify-between">
            <div>
              <div className="font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[var(--fg-muted)]">
                Highway 100 km/h Reaction Distance
              </div>
              <div className="font-mono-tech text-[32px] font-semibold tabular-nums text-[var(--fg-primary)]">
                <NumberFlow value={reactionMeters} format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }} />
                <span className="ml-1 text-[16px]" style={{ color: accent }}>meters</span>
              </div>
            </div>
            <span className="font-mono-tech text-[12px] text-[var(--fg-muted)]">
              (RT / 1000) × 27.78 m/s
            </span>
          </div>

          {/* Comparison bars: Fit (240ms) vs Your Run vs Fatigued (510ms) */}
          <div className="space-y-3 font-mono-tech text-[12px]">
            {[
              { label: 'Alert baseline (240 ms)', meters: 6.7, highlight: false },
              { label: `Your run (${lastRt} ms)`, meters: reactionMeters, highlight: true },
              { label: 'Sleep-deprived (510 ms)', meters: 14.2, highlight: false },
            ].map((row) => {
              const pct = Math.min(100, (row.meters / 18) * 100);
              return (
                <div key={row.label} className="space-y-1">
                  <div className="flex justify-between">
                    <span className={row.highlight ? 'text-[var(--fg-primary)]' : 'text-[var(--fg-muted)]'}>
                      {row.label}
                    </span>
                    <span className="tabular-nums" style={{ color: row.highlight ? accent : 'var(--fg-secondary)' }}>
                      {row.meters} m
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--border-hairline)]">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: row.highlight ? accent : 'var(--fg-muted)',
                        opacity: row.highlight ? 1 : 0.45,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
