import { useState } from 'react';
import { HardDrive, Cloud, ArrowRight } from 'lucide-react';
import { SafeNumberFlow as NumberFlow } from '@/components/ui/SafeNumberFlow';
import { soundEngine } from '@/features/audio/sound-engine';

export function CloudEdgeDfsWorld({ accent }: { accent: string }) {
  const [policy, setPolicy] = useState<'edge-first' | 'cloud-replica'>('edge-first');
  const [packets, setPackets] = useState(12);
  const [activeHop, setActiveHop] = useState<'edge' | 'cloud'>('edge');

  const dispatchChunk = () => {
    const hop = policy === 'edge-first' ? 'edge' : 'cloud';
    setActiveHop(hop);
    setPackets((p) => p + 1);
    soundEngine.playHitConfirm(hop === 'edge' ? 5 : 2, true);
  };

  const latencyMs = policy === 'edge-first' ? 4 : 38;
  const throughputMb = policy === 'edge-first' ? 420 : 115;

  return (
    <div className="space-y-6 border-y border-[var(--border-hairline)] py-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5">
          {(['edge-first', 'cloud-replica'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => {
                setPolicy(mode);
                setActiveHop(mode === 'edge-first' ? 'edge' : 'cloud');
                soundEngine.playSwitch(mode === 'edge-first');
              }}
              className="btn-tactile h-9 rounded-full border px-3.5 font-mono-tech text-[12px]"
              style={{
                borderColor: policy === mode ? accent : 'var(--border-hairline)',
                backgroundColor: policy === mode ? accent : 'transparent',
                color: policy === mode ? '#07131D' : 'var(--fg-secondary)',
              }}
            >
              {mode === 'edge-first' ? 'Smart Edge Route' : 'Cloud Cold Archive'}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={dispatchChunk}
          className="btn-tactile h-9 rounded-full border border-[var(--border-strong)] px-4 font-mono-tech text-[12px] text-[var(--fg-primary)] hover:border-[var(--project-accent)]"
        >
          Route 64MB Shard ({packets})
        </button>
      </div>

      {/* Live Hybrid Node Topology */}
      <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-3">
        <div className="rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]/50 p-4 font-mono-tech text-[12px]">
          <div className="text-[var(--fg-muted)]">SMART ROUTER</div>
          <div className="mt-1 text-[16px] font-semibold text-[var(--fg-primary)]">
            <NumberFlow value={throughputMb} /> MB/s
          </div>
          <div className="mt-0.5 text-[11px]" style={{ color: accent }}>
            ~<NumberFlow value={latencyMs} /> ms RTT
          </div>
        </div>

        <div
          className="flex items-center justify-between rounded-[12px] border p-4 font-mono-tech text-[12px] transition-colors"
          style={{
            borderColor: activeHop === 'edge' ? accent : 'var(--border-hairline)',
            backgroundColor: activeHop === 'edge' ? 'var(--accent-soft)' : 'transparent',
          }}
        >
          <div>
            <div className="flex items-center gap-1.5 text-[var(--fg-primary)]">
              <HardDrive size={14} style={{ color: accent }} />
              <span>LOCAL EDGE</span>
            </div>
            <div className="mt-1 text-[11px] text-[var(--fg-secondary)]">Hot shards · Low RTT</div>
          </div>
          <ArrowRight size={14} className="text-[var(--fg-muted)]" />
        </div>

        <div
          className="rounded-[12px] border p-4 font-mono-tech text-[12px] transition-colors"
          style={{
            borderColor: activeHop === 'cloud' ? accent : 'var(--border-hairline)',
            backgroundColor: activeHop === 'cloud' ? 'var(--accent-soft)' : 'transparent',
          }}
        >
          <div className="flex items-center gap-1.5 text-[var(--fg-primary)]">
            <Cloud size={14} style={{ color: accent }} />
            <span>CLOUD REPLICA</span>
          </div>
          <div className="mt-1 text-[11px] text-[var(--fg-secondary)]">Durable cold storage</div>
        </div>
      </div>
    </div>
  );
}
