import React, { useRef, useState } from 'react';
import { Eye, EyeOff, RotateCcw, Trash2 } from 'lucide-react';
import { soundEngine } from '@/features/audio/sound-engine';

interface Stroke {
  color: string;
  points: { x: number; y: number }[];
}

const WIRE_COLORS = [
  { id: 'canh', label: 'CAN-H', hex: '#23A9FA' },
  { id: 'vcc', label: '+12V IGN', hex: '#F43F5E' },
  { id: 'sig', label: 'CKP SIG', hex: '#F59E0B' },
  { id: 'gnd', label: 'GND', hex: '#E2E8F0' },
] as const;

export function BlueprintCanvasWorld({ accent }: { accent: string }) {
  const [strokes, setStrokes] = useState<Stroke[]>([
    {
      color: '#23A9FA',
      points: [
        { x: 112, y: 74 },
        { x: 185, y: 74 },
        { x: 215, y: 110 },
        { x: 310, y: 110 },
      ],
    },
  ]);
  const [activeColor, setActiveColor] = useState<string>(WIRE_COLORS[0].hex);
  const [showLayer, setShowLayer] = useState(true);
  const [drawing, setDrawing] = useState(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const getPoint = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 600,
      y: ((e.clientY - rect.top) / rect.height) * 240,
    };
  };

  const handleDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!showLayer) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getPoint(e);
    setDrawing(true);
    setStrokes((prev) => [...prev, { color: activeColor, points: [pt] }]);
    soundEngine.playHoverTick(1);
  };

  const handleMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!drawing) return;
    const pt = getPoint(e);
    setStrokes((prev) => {
      if (prev.length === 0) return prev;
      const next = [...prev];
      const last = next[next.length - 1];
      next[next.length - 1] = { ...last, points: [...last.points, pt] };
      return next;
    });
  };

  const handleUp = () => {
    setDrawing(false);
  };

  return (
    <div className="space-y-4 border-y border-[var(--border-hairline)] py-7">
      {/* Real Nested Folder Breadcrumb + Wire Color Tools */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="font-mono-tech text-[12px] text-[var(--fg-muted)]">
          Honda <span className="mx-1">/</span> CR-V <span className="mx-1">/</span> 2012 <span className="mx-1">/</span>{' '}
          <span style={{ color: accent }}>Engine_ECU_Pinout.svg</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {WIRE_COLORS.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => {
                setActiveColor(w.hex);
                soundEngine.playHoverTick(2);
              }}
              className="btn-tactile inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 font-mono-tech text-[11px]"
              style={{
                borderColor: activeColor === w.hex ? w.hex : 'var(--border-hairline)',
                color: activeColor === w.hex ? 'var(--fg-primary)' : 'var(--fg-secondary)',
              }}
            >
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: w.hex }} />
              <span>{w.label}</span>
            </button>
          ))}

          <button
            type="button"
            onClick={() => {
              setShowLayer((v) => !v);
              soundEngine.playSwitch(!showLayer);
            }}
            className="btn-tactile flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-hairline)] text-[var(--fg-secondary)] hover:border-[var(--accent)] hover:text-[var(--fg-primary)]"
            title={showLayer ? 'Hide annotation layer' : 'Show annotation layer'}
          >
            {showLayer ? <Eye size={13} /> : <EyeOff size={13} />}
          </button>

          <button
            type="button"
            onClick={() => {
              setStrokes((s) => s.slice(0, -1));
              soundEngine.playHoverTick(0);
            }}
            className="btn-tactile flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-hairline)] text-[var(--fg-secondary)] hover:border-[var(--accent)] hover:text-[var(--fg-primary)]"
            title="Undo last stroke"
          >
            <RotateCcw size={13} />
          </button>

          <button
            type="button"
            onClick={() => {
              setStrokes([]);
              soundEngine.playSwitch(false);
            }}
            className="btn-tactile flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-hairline)] text-[var(--fg-secondary)] hover:border-[var(--accent)] hover:text-[var(--fg-primary)]"
            title="Clear annotations"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {/* Real Drawable Interactive SVG Schematic Sheet */}
      <div className="relative overflow-hidden border border-[var(--border-hairline)] bg-[#0A131E]">
        <svg
          ref={svgRef}
          viewBox="0 0 600 240"
          onPointerDown={handleDown}
          onPointerMove={handleMove}
          onPointerUp={handleUp}
          onPointerLeave={handleUp}
          className="block h-[220px] w-full cursor-crosshair touch-none select-none sm:h-[250px]"
          aria-label="Interactive ECU schematic annotation canvas"
        >
          {/* Blueprint millimeter grid */}
          <defs>
            <pattern id="bp-grid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(35,169,250,0.12)" strokeWidth="0.8" />
            </pattern>
          </defs>
          <rect width="600" height="240" fill="url(#bp-grid)" />

          {/* Base ECU Schematic Blocks (untouched underneath annotation layer) */}
          <rect x="34" y="42" width="110" height="156" rx="6" stroke="rgba(226,232,240,0.45)" strokeWidth="1.4" fill="rgba(15,23,42,0.55)" />
          <text x="54" y="66" fill="#E2E8F0" fontSize="11" fontFamily="monospace">ECM / PCM</text>
          <text x="48" y="96" fill="#94A3B8" fontSize="10" fontFamily="monospace">A12 · CAN-H</text>
          <text x="48" y="124" fill="#94A3B8" fontSize="10" fontFamily="monospace">A13 · CAN-L</text>
          <text x="48" y="152" fill="#94A3B8" fontSize="10" fontFamily="monospace">B04 · +12V</text>
          <text x="48" y="180" fill="#94A3B8" fontSize="10" fontFamily="monospace">B09 · GND</text>

          <rect x="448" y="54" width="118" height="132" rx="6" stroke="rgba(226,232,240,0.45)" strokeWidth="1.4" fill="rgba(15,23,42,0.55)" />
          <text x="466" y="78" fill="#E2E8F0" fontSize="11" fontFamily="monospace">EPS MODULE</text>
          <text x="466" y="108" fill="#94A3B8" fontSize="10" fontFamily="monospace">PIN 6 · H</text>
          <text x="466" y="136" fill="#94A3B8" fontSize="10" fontFamily="monospace">PIN 14 · L</text>
          <text x="466" y="164" fill="#94A3B8" fontSize="10" fontFamily="monospace">120Ω TERM</text>

          {/* Reference dashed trace */}
          <path d="M144 120 H448" stroke="rgba(148,163,184,0.35)" strokeWidth="1.2" strokeDasharray="5 5" />

          {/* Separate Freehand Annotation Layer */}
          {showLayer &&
            strokes.map((s, idx) => (
              <polyline
                key={idx}
                points={s.points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}
                fill="none"
                stroke={s.color}
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
        </svg>

        <span className="pointer-events-none absolute right-3 bottom-2 font-mono-tech text-[11px] text-white/55">
          Draw directly on the schematic to test non-destructive wire annotation
        </span>
      </div>
    </div>
  );
}
