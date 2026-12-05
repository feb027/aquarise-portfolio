import { useEffect, useState } from 'react';
import { Maximize2, X } from 'lucide-react';
import { soundEngine } from '@/features/audio/sound-engine';

export interface GalleryPhoto {
  src: string;
  caption: string;
}

export function ProjectGalleryStrip({
  photos,
  accent,
}: {
  photos: GalleryPhoto[];
  accent: string;
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setLightboxOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen]);

  if (!photos || photos.length === 0) return null;
  const current = photos[activeIdx] ?? photos[0];

  return (
    <section aria-label="Real project screenshots" className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono-tech text-[12px] uppercase tracking-[0.08em] text-[var(--fg-muted)]">
          Captured from build ({activeIdx + 1} / {photos.length})
        </span>
        <button
          type="button"
          onClick={() => {
            setLightboxOpen(true);
            soundEngine.playSwitch(true);
          }}
          className="btn-tactile inline-flex h-11 items-center gap-1.5 rounded-full border border-[var(--border-hairline)] px-3.5 font-mono-tech text-[11px] text-[var(--fg-secondary)] hover:border-[var(--project-accent)] hover:text-[var(--fg-primary)] sm:h-8 sm:px-3"
        >
          <Maximize2 size={12} />
          <span>Expand</span>
        </button>
      </div>

      {/* Main real screenshot display (aspect-locked to prevent CLS on load & tab switch) */}
      <button
        type="button"
        onClick={() => {
          setLightboxOpen(true);
          soundEngine.playHoverTick(activeIdx);
        }}
        className="group relative block w-full overflow-hidden rounded-[16px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-left"
      >
        <div className="flex aspect-[16/10] w-full items-center justify-center bg-[var(--bg-canvas)]/35">
          <img
            src={current.src}
            alt={current.caption}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.01]"
          />
        </div>
        <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]/85 px-4 py-2.5 font-mono-tech text-[12px] text-[var(--fg-secondary)]">
          {current.caption}
        </div>
      </button>

      {/* Thumbnail selector strip when multiple screenshots exist */}
      {photos.length > 1 && (
        <div className="flex flex-nowrap gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {photos.map((photo, idx) => {
            const selected = idx === activeIdx;
            return (
              <button
                key={photo.src}
                type="button"
                onClick={() => {
                  setActiveIdx(idx);
                  soundEngine.playHoverTick(idx);
                }}
                className="btn-tactile relative h-16 w-28 shrink-0 overflow-hidden rounded-[10px] border transition-opacity"
                style={{
                  borderColor: selected ? accent : 'var(--border-hairline)',
                  opacity: selected ? 1 : 0.55,
                }}
              >
                <img
                  src={photo.src}
                  alt={photo.caption}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Clean fullscreen lightbox */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Expanded project screenshot"
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-[9990] flex flex-col items-center justify-center overscroll-contain bg-black/85 p-4 backdrop-blur-md sm:p-8"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close expanded screenshot"
            className="btn-tactile fixed top-5 right-5 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white hover:border-[var(--accent-bright)]"
          >
            <X size={18} />
          </button>
          <img
            src={current.src}
            alt={current.caption}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[82vh] max-w-full rounded-[12px] border border-white/15 object-contain"
          />
          <p className="mt-3 font-mono-tech text-[12px] text-white/80">{current.caption}</p>
        </div>
      )}
    </section>
  );
}
