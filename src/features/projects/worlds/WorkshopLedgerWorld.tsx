import { useState } from 'react';
import { Lock, Unlock } from 'lucide-react';
import { soundEngine } from '@/features/audio/sound-engine';

const BR03_STAGES = [
  { code: '01', name: 'Diterima', locked: false, note: 'Unit logged with anonymous 4-digit public tracking code (BR-01).' },
  { code: '02', name: 'Diagnosa', locked: false, note: 'Technician inspects ECU board & captures compressed Canvas progress photo.' },
  { code: '03', name: 'Persetujuan', locked: false, note: 'Customer confirms estimate via /cek/[code] + last 4 WhatsApp digits.' },
  { code: '04', name: 'Pengerjaan', locked: false, note: 'Module repair & component replacement tracked independently.' },
  { code: '05', name: 'Uji QC', locked: false, note: 'Bench verification pass before final billing.' },
  { code: '06', name: 'Siap Ambil', locked: true, note: 'All modules final: billing items auto-locked (BR-07).' },
  { code: '07', name: 'Selesai', locked: true, note: 'Full payment validated (BR-06), warranty window active (BR-08).' },
] as const;

export function WorkshopLedgerWorld({ accent }: { accent: string }) {
  const [stageIdx, setStageIdx] = useState(3);
  const [paymentMethod, setPaymentMethod] = useState<'QRIS' | 'TRANSFER' | 'TUNAI'>('QRIS');

  const current = BR03_STAGES[stageIdx];

  return (
    <div className="space-y-6 border-y border-[var(--border-hairline)] py-7">
      {/* Interactive BR-03 7-Step Visual Pipeline */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[var(--fg-muted)]">
          <span>BR-03 Validated State Machine · Click any stage</span>
          <span style={{ color: accent }}>Ticket #MT-4829</span>
        </div>

        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-7">
          {BR03_STAGES.map((st, idx) => {
            const passed = idx <= stageIdx;
            const active = idx === stageIdx;
            return (
              <button
                key={st.code}
                type="button"
                onClick={() => {
                  setStageIdx(idx);
                  soundEngine.playHoverTick(idx % 5);
                }}
                className="btn-tactile flex flex-col items-start gap-1 border-t-2 pt-2.5 pb-1.5 text-left transition-colors"
                style={{
                  borderColor: passed ? accent : 'var(--border-hairline)',
                }}
              >
                <span className="font-mono-tech text-[11px] text-[var(--fg-muted)]">{st.code}</span>
                <span
                  className="text-[13px] font-medium"
                  style={{ color: active ? accent : passed ? 'var(--fg-primary)' : 'var(--fg-muted)' }}
                >
                  {st.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Minimal-Hairline A4 Service Receipt Preview */}
      <div className="grid grid-cols-1 gap-6 border-t border-[var(--border-hairline)] pt-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="space-y-1">
            <div className="font-mono-tech text-[11px] uppercase text-[var(--fg-muted)]">Active Rule</div>
            <div className="text-[18px] font-semibold text-[var(--fg-primary)]">{current.name}</div>
            <p className="meta-sm text-[var(--fg-secondary)]">{current.note}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(['QRIS', 'TRANSFER', 'TUNAI'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setPaymentMethod(m);
                  soundEngine.playSwitch(true);
                }}
                className="btn-tactile h-8 rounded-full border px-3 font-mono-tech text-[11px]"
                style={{
                  borderColor: paymentMethod === m ? accent : 'var(--border-hairline)',
                  color: paymentMethod === m ? accent : 'var(--fg-secondary)',
                }}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Minimal Hairline Receipt (Opsi A print aesthetic) */}
        <div className="border border-[var(--border-strong)] bg-[var(--bg-surface)]/70 p-5 font-mono-tech text-[12px] lg:col-span-7">
          <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
            <span className="font-semibold text-[var(--fg-primary)]">MULTITECH TASIKMALAYA · NOTA SERVIS</span>
            <span className="inline-flex items-center gap-1" style={{ color: accent }}>
              {current.locked ? <Lock size={12} /> : <Unlock size={12} />}
              {current.locked ? 'BR-07 LOCKED' : 'EDITABLE'}
            </span>
          </div>
          <div className="divide-y divide-[var(--border-hairline)] py-2">
            <div className="flex justify-between py-1.5 text-[var(--fg-secondary)]">
              <span>Unit · ECU Honda CR-V Gen 4</span>
              <span>Status: {current.name}</span>
            </div>
            <div className="flex justify-between py-1.5 text-[var(--fg-secondary)]">
              <span>DIAGNOSA + JASA + IC DRIVER</span>
              <span className="tabular-nums text-[var(--fg-primary)]">Rp 850.000</span>
            </div>
            <div className="flex justify-between py-1.5 text-[var(--fg-secondary)]">
              <span>Metode ({paymentMethod})</span>
              <span style={{ color: accent }}>
                {stageIdx >= 6 ? 'LUNAS · GARANSI 30 HARI' : 'MENUNGGU PELUNASAN'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
