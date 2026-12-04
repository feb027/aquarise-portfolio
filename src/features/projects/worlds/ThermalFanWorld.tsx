import { useState } from 'react';
import { Fan } from 'lucide-react';
import { SafeNumberFlow as NumberFlow } from '@/components/ui/SafeNumberFlow';
import { soundEngine } from '@/features/audio/sound-engine';

export function ThermalFanWorld({ accent }: { accent: string }) {
  const [tempC, setTempC] = useState(88);
  const [relayOn, setRelayOn] = useState(false);

  // Authentic hysteresis: fan engages >= 92°C, stays on until <= 86°C
  const handleTempChange = (next: number) => {
    setTempC(next);
    if (!relayOn && next >= 92) {
      setRelayOn(true);
      soundEngine.playSwitch(true);
    } else if (relayOn && next <= 86) {
      setRelayOn(false);
      soundEngine.playSwitch(false);
    }
  };

  // Approximate Honda NTC ECT sensor voltage curve (inverse: hotter = lower voltage)
  const ectVolts = Number(Math.max(0.35, 3.4 - ((tempC - 60) / 50) * 2.75).toFixed(2));

  return (
    <div className="space-y-6 border-y border-[var(--border-hairline)] py-7">
      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
        {/* Simulated 0.91" 128x32 Monochrome OLED Screen */}
        <div className="lg:col-span-6">
          <div className="rounded-[14px] border-2 border-[var(--border-strong)] bg-[#06090F] p-5 font-mono-tech">
            <div className="flex items-center justify-between text-[11px] text-[#38BDF8]/70">
              <span>CR-V GEN 3 · OLED 0.91&quot;</span>
              <span>ECT {ectVolts.toFixed(2)}V</span>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <div className="text-[36px] font-semibold leading-none tabular-nums text-[#E0F2FE]">
                <NumberFlow value={tempC} />°C
              </div>
              <div className="flex items-center gap-2.5">
                <Fan
                  size={28}
                  style={{
                    color: relayOn ? accent : '#475569',
                    animation: relayOn ? 'curtain-spin 650ms linear infinite' : undefined,
                  }}
                />
                <div className="text-right text-[12px]">
                  <div style={{ color: relayOn ? accent : '#64748B' }}>
                    {relayOn ? 'RELAY 12V ON' : 'STANDBY'}
                  </div>
                  <div className="text-[10px] text-[#64748B]">HYST 86-92°C</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Coolant Temperature Slider */}
        <div className="space-y-4 lg:col-span-6">
          <div className="space-y-1">
            <div className="font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[var(--fg-muted)]">
              Simulate OEM Coolant Temperature (ECT Tap)
            </div>
            <p className="meta-sm text-[var(--fg-secondary)]">
              Drag above <strong className="text-[var(--fg-primary)]">92°C</strong> to fire the 12V emergency fan relay, then cool below <strong className="text-[var(--fg-primary)]">86°C</strong> to observe hysteresis release.
            </p>
          </div>
          <input
            type="range"
            min={65}
            max={105}
            value={tempC}
            onChange={(e) => handleTempChange(Number(e.target.value))}
            className="w-full accent-[var(--project-accent)]"
          />
          <div className="flex justify-between font-mono-tech text-[11px] text-[var(--fg-muted)]">
            <span>65°C Warmup</span>
            <span>86°C Cutoff</span>
            <span style={{ color: accent }}>92°C Trigger</span>
            <span>105°C Hot</span>
          </div>
        </div>
      </div>
    </div>
  );
}
