export type CoverStyle = 'waveform' | 'grid' | 'terminal' | 'split-frame' | 'signal' | 'midi';

interface ProjectArtworkProps {
  style: CoverStyle;
  accent: string;
  title: string;
  className?: string;
}

/**
 * Lightweight, resolution-independent architectural SVG artwork per project.
 * Zero raster bloat, crisp at any DPI, themed dynamically by the project's accent.
 */
export function ProjectArtwork({ style, accent, title, className = '' }: ProjectArtworkProps) {
  return (
    <div
      className={`relative overflow-hidden select-none ${className}`}
      style={{
        backgroundColor: 'var(--bg-surface-elevated)',
      }}
      aria-label={`${title} visual artwork`}
    >
      <svg
        viewBox="0 0 480 280"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full block"
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Subtle technical backdrop grid */}
        <defs>
          <pattern id={`grid-${style}-${title.length}`} width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" stroke="currentColor" strokeOpacity="0.06" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="480" height="280" fill={`url(#grid-${style}-${title.length})`} />

        {style === 'waveform' && (
          <g>
            {/* Audio bars & low-latency signal arc */}
            {[28, 52, 92, 64, 118, 86, 138, 102, 74, 128, 90, 56, 82, 46, 30].map((h, i) => (
              <rect
                key={i}
                x={62 + i * 24}
                y={140 - h / 2}
                width="10"
                height={h}
                rx="5"
                fill={i >= 4 && i <= 9 ? accent : 'currentColor'}
                fillOpacity={i >= 4 && i <= 9 ? 0.92 : 0.16}
              />
            ))}
            <line x1="40" y1="140" x2="440" y2="140" stroke="currentColor" strokeOpacity="0.14" strokeWidth="1" />
          </g>
        )}

        {style === 'terminal' && (
          <g>
            {/* Clean capture timeline & keyframe markers */}
            <rect x="52" y="54" width="376" height="172" rx="12" stroke="currentColor" strokeOpacity="0.15" strokeWidth="1.2" />
            <line x1="52" y1="90" x2="428" y2="90" stroke="currentColor" strokeOpacity="0.1" strokeWidth="1" />
            <circle cx="72" cy="72" r="4" fill={accent} />
            <circle cx="88" cy="72" r="4" fill="currentColor" fillOpacity="0.2" />
            <circle cx="104" cy="72" r="4" fill="currentColor" fillOpacity="0.2" />
            {/* Timeline track */}
            <rect x="76" y="136" width="328" height="14" rx="7" fill="currentColor" fillOpacity="0.08" />
            <rect x="148" y="136" width="116" height="14" rx="7" fill={accent} fillOpacity="0.88" />
            <line x1="206" y1="112" x2="206" y2="178" stroke={accent} strokeWidth="2" />
            <circle cx="206" cy="112" r="4.5" fill={accent} />
            {/* Subtle frame bars */}
            <rect x="76" y="176" width="84" height="6" rx="3" fill="currentColor" fillOpacity="0.16" />
            <rect x="172" y="176" width="140" height="6" rx="3" fill="currentColor" fillOpacity="0.1" />
          </g>
        )}

        {style === 'grid' && (
          <g>
            {/* Unified Swiss modular layout diagram */}
            <rect x="56" y="48" width="368" height="184" rx="12" stroke="currentColor" strokeOpacity="0.15" strokeWidth="1.2" />
            <line x1="192" y1="48" x2="192" y2="232" stroke="currentColor" strokeOpacity="0.12" strokeWidth="1" />
            <line x1="192" y1="126" x2="424" y2="126" stroke="currentColor" strokeOpacity="0.12" strokeWidth="1" />
            <rect x="76" y="72" width="94" height="10" rx="5" fill={accent} />
            <rect x="76" y="96" width="72" height="8" rx="4" fill="currentColor" fillOpacity="0.18" />
            <rect x="76" y="116" width="86" height="8" rx="4" fill="currentColor" fillOpacity="0.12" />
            <rect x="76" y="136" width="60" height="8" rx="4" fill="currentColor" fillOpacity="0.12" />
            <rect x="216" y="72" width="184" height="32" rx="8" fill={accent} fillOpacity="0.18" stroke={accent} strokeOpacity="0.5" />
            <rect x="216" y="148" width="84" height="60" rx="8" fill="currentColor" fillOpacity="0.08" />
            <rect x="314" y="148" width="86" height="60" rx="8" fill="currentColor" fillOpacity="0.08" />
          </g>
        )}

        {style === 'signal' && (
          <g>
            {/* Telemetry pulse waveform */}
            <path
              d="M 36 168 L 116 168 L 146 112 L 174 204 L 208 74 L 240 192 L 268 134 L 300 168 L 444 168"
              stroke={accent}
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="208" cy="74" r="6" fill={accent} />
            <circle cx="208" cy="74" r="14" stroke={accent} strokeOpacity="0.35" strokeWidth="1.5" />
            <line x1="36" y1="168" x2="444" y2="168" stroke="currentColor" strokeOpacity="0.12" strokeWidth="1" strokeDasharray="4 6" />
          </g>
        )}

        {style === 'split-frame' && (
          <g>
            {/* Precision inspection split-frame with bounding markers */}
            <rect x="64" y="48" width="352" height="184" rx="12" stroke="currentColor" strokeOpacity="0.15" strokeWidth="1.2" />
            <line x1="240" y1="48" x2="240" y2="232" stroke={accent} strokeWidth="2" />
            <circle cx="240" cy="140" r="12" fill={accent} />
            <path d="M236 140h8M240 136v8" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
            {/* Detection frame left */}
            <rect x="98" y="88" width="96" height="104" rx="6" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1.5" strokeDasharray="5 4" />
            {/* Detection frame right (accent) */}
            <rect x="278" y="84" width="102" height="110" rx="6" stroke={accent} strokeWidth="1.8" fill={accent} fillOpacity="0.1" />
            <circle cx="329" cy="139" r="18" stroke={accent} strokeOpacity="0.65" strokeWidth="1.5" />
          </g>
        )}

        {style === 'midi' && (
          <g>
            {/* Piano roll / musical rhythm grid */}
            {[0, 1, 2, 3, 4].map((row) => (
              <line
                key={row}
                x1="56"
                y1={72 + row * 34}
                x2="424"
                y2={72 + row * 34}
                stroke="currentColor"
                strokeOpacity="0.1"
                strokeWidth="1"
              />
            ))}
            <rect x="74" y="94" width="66" height="18" rx="5" fill={accent} />
            <rect x="156" y="60" width="54" height="18" rx="5" fill={accent} fillOpacity="0.8" />
            <rect x="224" y="128" width="84" height="18" rx="5" fill={accent} />
            <rect x="322" y="94" width="68" height="18" rx="5" fill={accent} fillOpacity="0.72" />
            <rect x="136" y="162" width="76" height="18" rx="5" fill="currentColor" fillOpacity="0.18" />
            <rect x="292" y="162" width="56" height="18" rx="5" fill="currentColor" fillOpacity="0.18" />
          </g>
        )}
      </svg>
    </div>
  );
}
