import { useState } from 'react';
import { Play } from 'lucide-react';
import { SafeNumberFlow as NumberFlow } from '@/components/ui/SafeNumberFlow';
import { soundEngine } from '@/features/audio/sound-engine';

const CLIPS = [
  { label: '00:14 · Entry Flick', pos: 20, fps: 242, mb: 16.8 },
  { label: '01:08 · 1v3 Clutch', pos: 54, fps: 239, mb: 24.4 },
  { label: '02:31 · Eco Ace', pos: 86, fps: 241, mb: 31.2 },
] as const;

export function ReplayHudWorld({ accent }: { accent: string }) {
  const [clipIdx, setClipIdx] = useState(1);
  const [bufferSec, setBufferSec] = useState<15 | 30 | 60>(30);
  const [compareBloat, setCompareBloat] = useState(false);

  const clip = CLIPS[clipIdx];
  const displayedFps = compareBloat ? clip.fps - 38 : clip.fps;
  const displayedRamMb = compareBloat ? 640 : bufferSec === 15 ? 42 : bufferSec === 30 ? 68 : 112;

  return (
    <div className="space-y-6 border-y border-[var(--border-hairline)] py-7">
      {/* Replay Buffer Timeline HUD */}
      <div className="relative border border-[var(--border-hairline)] bg-[var(--bg-surface)]/55 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[12px]">
          <span className="flex items-center gap-2" style={{ color: accent }}>
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: accent }} />
            RING BUFFER · {bufferSec}s WINDOW
          </span>
          <span className="tabular-nums text-[var(--fg-secondary)]">
            {clip.mb} MB · H.264 NVENC/AMF
          </span>
        </div>

        <div className="relative mt-9 mb-4 h-2 w-full rounded-full bg-[var(--border-hairline)]">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${clip.pos}%`, backgroundColor: accent }}
          />
          {CLIPS.map((c, idx) => (
            <button
              key={c.label}
              type="button"
              onClick={() => {
                setClipIdx(idx);
                soundEngine.playHitConfirm(idx + 1, true);
              }}
              style={{ left: `${c.pos}%` }}
              aria-label={`Select ${c.label}`}
              className="btn-tactile absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] p-1.5"
            >
              <span
                className="block h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: idx === clipIdx ? accent : 'var(--fg-muted)' }}
              />
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 pt-3">
          {CLIPS.map((c, idx) => (
            <button
              key={c.label}
              type="button"
              onClick={() => {
                setClipIdx(idx);
                soundEngine.playHoverTick(idx);
              }}
              className="btn-tactile inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 meta-sm font-medium"
              style={{
                borderColor: idx === clipIdx ? accent : 'var(--border-hairline)',
                color: idx === clipIdx ? 'var(--fg-primary)' : 'var(--fg-secondary)',
              }}
            >
              <Play size={11} />
              <span>{c.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Zero-Bloat Overhead Comparator */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-6 font-mono-tech">
          <div>
            <div className="text-[24px] font-semibold tabular-nums text-[var(--fg-primary)]">
              <NumberFlow value={displayedFps} />
              <span className="ml-1 text-[12px]" style={{ color: accent }}>FPS</span>
            </div>
            <div className="text-[11px] text-[var(--fg-muted)]">In-Game Frame Rate</div>
          </div>
          <div>
            <div className="text-[24px] font-semibold tabular-nums text-[var(--fg-primary)]">
              <NumberFlow value={displayedRamMb} />
              <span className="ml-1 text-[12px] text-[var(--fg-muted)]">MB</span>
            </div>
            <div className="text-[11px] text-[var(--fg-muted)]">Background RAM</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {([15, 30, 60] as const).map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => {
                setBufferSec(sec);
                soundEngine.playHoverTick(sec);
              }}
              className="btn-tactile h-9 rounded-full border px-3 font-mono-tech text-[12px]"
              style={{
                borderColor: bufferSec === sec ? accent : 'var(--border-hairline)',
                color: bufferSec === sec ? accent : 'var(--fg-secondary)',
              }}
            >
              {sec}s
            </button>
          ))}

          <button
            type="button"
            onClick={() => {
              setCompareBloat((v) => !v);
              soundEngine.playSwitch(!compareBloat);
            }}
            className="btn-tactile h-9 rounded-full border px-3.5 meta-sm font-medium"
            style={{
              borderColor: compareBloat ? 'var(--fg-muted)' : accent,
              backgroundColor: compareBloat ? 'transparent' : accent,
              color: compareBloat ? 'var(--fg-secondary)' : '#07131D',
            }}
          >
            {compareBloat ? 'Simulated Ad-Overlay' : 'Zero-Bloat Mode'}
          </button>
        </div>
      </div>
    </div>
  );
}
