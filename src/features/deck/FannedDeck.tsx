import React, { useCallback, useEffect, useRef, useState } from 'react';
import { LazyMotion, MotionConfig, m } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { loadMotionFeatures } from '@/lib/motion-features';
import { PORTAL_CARDS, type PortalCardDef } from '@/data/profile';
import { $activePortalIndex, setActivePortalIndex } from '@/stores/deck';
import { CardFaceVisual } from './CardFaceVisual';
import { soundEngine } from '@/features/audio/sound-engine';
import { openPortalWithIris } from '@/lib/navigation';
import { isCoarsePointer, prefersReducedMotion } from '@/lib/perf-governor';

interface FannedDeckProps {
  counts: {
    projects: number;
    lab: number;
    notes: number;
  };
}

const DEFAULT_ACTIVE_INDEX = 2;

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

function CardSurface({
  portal,
  isActive,
  counts,
  coarse,
  reduced,
  onClick,
}: {
  portal: PortalCardDef;
  isActive: boolean;
  counts: FannedDeckProps['counts'];
  coarse: boolean;
  reduced: boolean;
  onClick: (e: React.MouseEvent<HTMLDivElement>) => void;
}) {
  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (coarse || reduced || !isActive) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    e.currentTarget.style.setProperty('--glare-x', `${(px * 100).toFixed(1)}%`);
    e.currentTarget.style.setProperty('--glare-y', `${(py * 100).toFixed(1)}%`);
    e.currentTarget.style.setProperty('--tilt-x', `${((0.5 - py) * 7).toFixed(2)}deg`);
    e.currentTarget.style.setProperty('--tilt-y', `${((px - 0.5) * 9).toFixed(2)}deg`);
  };

  const handleLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    e.currentTarget.style.setProperty('--tilt-x', '0deg');
    e.currentTarget.style.setProperty('--tilt-y', '0deg');
  };

  return (
    <div
      role="button"
      tabIndex={isActive ? 0 : -1}
      aria-label={isActive ? `Open ${portal.title}: ${portal.subtitle}` : `Select ${portal.title}`}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick(e as unknown as React.MouseEvent<HTMLDivElement>);
        }
      }}
      style={{
        backgroundColor: isActive ? 'var(--bg-active-card)' : 'var(--bg-surface)',
        color: isActive ? 'var(--fg-on-active-card)' : 'var(--fg-primary)',
        borderColor: isActive ? 'var(--border-active-card)' : 'var(--border-hairline)',
        boxShadow: isActive ? 'var(--shadow-panel)' : '0 10px 28px rgba(0,0,0,0.28)',
      }}
      className={`group relative flex h-full w-full cursor-pointer flex-col justify-between overflow-hidden rounded-[22px] border p-5 transition-colors duration-200 select-none ${
        isActive ? 'deck-card-active card-tilt-inner' : ''
      }`}
    >
      {isActive && <div className="active-card-glare" aria-hidden="true" />}

      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: portal.accent, opacity: isActive ? 1 : 0.78 }}
            aria-hidden="true"
          />
          <span className="text-[16px] font-semibold tracking-[-0.02em]">{portal.title}</span>
        </div>
        <span
          className="flex h-7 w-7 items-center justify-center rounded-full transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          style={{
            backgroundColor: isActive ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.06)',
            color: isActive ? 'var(--fg-on-active-card)' : 'var(--fg-secondary)',
          }}
        >
          <ArrowUpRight size={14} strokeWidth={2} />
        </span>
      </div>

      <div className="relative z-10 my-3 flex-1">
        <CardFaceVisual portal={portal} isActive={isActive} counts={counts} />
      </div>

      <div
        className="relative z-10 border-t pt-3"
        style={{
          borderColor: isActive ? 'var(--border-active-card)' : 'var(--border-hairline)',
        }}
      >
        <p
          className="meta-sm line-clamp-2"
          style={{
            color: isActive ? 'var(--fg-on-active-card-muted)' : 'var(--fg-secondary)',
          }}
        >
          {portal.subtitle}
        </p>
      </div>
    </div>
  );
}

/**
 * Mobile (<768px): Spring-Physics Touch Fanned Hand.
 * Matches desktop's tactile fanned feel with 1:1 thumb-follow drag, velocity flick, and peeking neighbor cards.
 */
function MobileFannedDeck({
  counts,
  selectedIndex,
  onSelectIndex,
  onOpen,
  coarse,
  reduced,
}: {
  counts: FannedDeckProps['counts'];
  selectedIndex: number;
  onSelectIndex: (idx: number) => void;
  onOpen: (portal: PortalCardDef, el: HTMLElement | null) => void;
  coarse: boolean;
  reduced: boolean;
}) {
  const portals = PORTAL_CARDS;
  const [dragDx, setDragDx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const didSwipeRef = useRef(false);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const t = e.touches[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY, time: performance.now() };
    didSwipeRef.current = false;
    setIsDragging(true);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    const t = e.touches[0];
    if (!start || !t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > Math.abs(dy) * 0.9 && Math.abs(dx) > 6) {
      didSwipeRef.current = true;
      // Soft rubber-band resistance at deck edges
      const atStart = selectedIndex === 0 && dx > 0;
      const atEnd = selectedIndex === portals.length - 1 && dx < 0;
      const resisted = atStart || atEnd ? dx * 0.32 : dx;
      setDragDx(clamp(resisted, -180, 180));
    }
  };

  const handleTouchEnd = () => {
    const start = touchStartRef.current;
    if (start) {
      const dt = Math.max(16, performance.now() - start.time);
      const velocity = dragDx / dt; // px/ms
      if (dragDx < -42 || velocity < -0.32) {
        onSelectIndex(clamp(selectedIndex + 1, 0, portals.length - 1));
      } else if (dragDx > 42 || velocity > 0.32) {
        onSelectIndex(clamp(selectedIndex - 1, 0, portals.length - 1));
      }
    }
    touchStartRef.current = null;
    setIsDragging(false);
    setDragDx(0);
    window.setTimeout(() => {
      didSwipeRef.current = false;
    }, 60);
  };

  // Continuous fractional index during thumb drag for fluid fan interpolation
  const fractionalDelta = dragDx / 165;

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={loadMotionFeatures} strict>
        <div className="flex w-full flex-col items-center">
        <div
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchEnd}
          className="relative -mx-4 flex h-[360px] w-[calc(100%+2rem)] touch-pan-y items-center justify-center overflow-hidden select-none sm:-mx-6 sm:w-[calc(100%+3rem)]"
          style={{
            WebkitMaskImage:
              'linear-gradient(to right, transparent 0%, black 9%, black 91%, transparent 100%)',
            maskImage:
              'linear-gradient(to right, transparent 0%, black 9%, black 91%, transparent 100%)',
          }}
          role="region"
          aria-label="Touch fanned portal cards"
        >
          {portals.map((portal, index) => {
            const rel = index - selectedIndex + fractionalDelta;
            const abs = Math.abs(rel);
            const isActive = index === selectedIndex;

            const x = rel * 124;
            const y = abs * abs * 12 - (isActive ? 8 : 0);
            const rotate = clamp(rel * 6.4, -16, 16);
            const scale = clamp(1.02 - abs * 0.12, 0.78, 1.02);
            const opacity = clamp(1 - abs * 0.28, 0.34, 1);
            const zIndex = 30 - Math.round(abs * 6);

            return (
              <m.div
                key={portal.id}
                style={{
                  position: 'absolute',
                  width: '240px',
                  height: '316px',
                  transformOrigin: '50% 145%',
                  zIndex,
                }}
                initial={false}
                animate={{ x, y, rotate, scale, opacity }}
                transition={
                  reduced
                    ? { duration: 0.01 }
                    : isDragging
                      ? { type: 'tween', duration: 0.04, ease: 'linear' }
                      : { type: 'spring', stiffness: 360, damping: 30, mass: 0.78 }
                }
              >
                <CardSurface
                  portal={portal}
                  isActive={isActive}
                  counts={counts}
                  coarse={coarse}
                  reduced={reduced}
                  onClick={(e) => {
                    if (didSwipeRef.current) return;
                    if (isActive) {
                      onOpen(portal, e.currentTarget);
                    } else {
                      onSelectIndex(index);
                    }
                  }}
                />
              </m.div>
            );
          })}
        </div>

        {/* Clean 5-portal position indicator */}
        <div className="mt-1 flex items-center gap-2 md:hidden" role="tablist" aria-label="Select portal card">
          {portals.map((portal, idx) => {
            const active = idx === selectedIndex;
            return (
              <button
                key={portal.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Focus ${portal.title}`}
                onClick={() => onSelectIndex(idx)}
                className="btn-tactile flex h-11 items-center justify-center px-2"
              >
                <span
                  className="block h-1.5 rounded-full transition-[width,background-color] duration-200 ease-out"
                  style={{
                    width: active ? '22px' : '6px',
                    backgroundColor: active ? portal.accent : 'var(--border-strong)',
                  }}
                />
              </button>
            );
          })}
        </div>
      </div>
      </LazyMotion>
    </MotionConfig>
  );
}

export function FannedDeck({ counts }: FannedDeckProps) {
  const portals = PORTAL_CARDS;
  const [mounted, setMounted] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [coarse, setCoarse] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(DEFAULT_ACTIVE_INDEX);

  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dragStartXRef = useRef<number | null>(null);
  const wheelAccumRef = useRef<number>(0);
  const wheelLockUntilRef = useRef<number>(0);

  useEffect(() => {
    setMounted(true);
    const saved = $activePortalIndex.get();
    if (saved >= 0 && saved < portals.length) {
      setSelectedIndex(saved);
    }

    const syncMedia = () => {
      const vw = Math.min(window.innerWidth, document.documentElement.clientWidth || window.innerWidth);
      setIsMobile(vw < 768 || window.matchMedia('(max-width: 767px)').matches);
      setCoarse(isCoarsePointer());
      setReduced(prefersReducedMotion());
    };
    syncMedia();
    const onRecenter = () => {
      setSelectedIndex(DEFAULT_ACTIVE_INDEX);
      setActivePortalIndex(DEFAULT_ACTIVE_INDEX);
      soundEngine.playDeckGather();
    };
    window.addEventListener('resize', syncMedia, { passive: true });
    window.addEventListener('aquarise:recenter-deck', onRecenter);
    return () => {
      window.removeEventListener('resize', syncMedia);
      window.removeEventListener('aquarise:recenter-deck', onRecenter);
    };
  }, [portals.length]);

  const selectCard = useCallback((nextIdx: number) => {
    const clamped = clamp(nextIdx, 0, PORTAL_CARDS.length - 1);
    setSelectedIndex((prev) => {
      if (prev !== clamped) {
        setActivePortalIndex(clamped);
        soundEngine.playCardFlick(clamped);
      }
      return clamped;
    });
  }, []);

  const openPortalFromElement = useCallback(
    (portal: PortalCardDef, el?: HTMLElement | null) => {
      let ox = 50;
      let oy = 50;
      if (el && typeof window !== 'undefined') {
        const rect = el.getBoundingClientRect();
        ox = Math.round(((rect.left + rect.width / 2) / window.innerWidth) * 100);
        oy = Math.round(((rect.top + rect.height / 2) / window.innerHeight) * 100);
      }
      openPortalWithIris(portal.id, portal.href, portal.title, portal.accent, ox, oy);
    },
    []
  );

  // Desktop keyboard shortcuts: Arrows, Enter, R (random pick)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        selectCard((selectedIndex + 1) % portals.length);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        selectCard((selectedIndex - 1 + portals.length) % portals.length);
      } else if (e.key === 'Enter' && document.activeElement === document.body) {
        e.preventDefault();
        const active = portals[selectedIndex];
        if (active) openPortalFromElement(active, cardRefs.current[selectedIndex]);
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        const others = portals.map((_, i) => i).filter((i) => i !== selectedIndex);
        const pick = others[Math.floor(Math.random() * others.length)] ?? 2;
        selectCard(pick);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openPortalFromElement, portals, selectCard, selectedIndex]);

  // Smooth wheel step across the 5 fixed hand slots
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const now = performance.now();
    if (now < wheelLockUntilRef.current) return;
    const dominant = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(dominant) < 4) return;

    wheelAccumRef.current += dominant;
    if (Math.abs(wheelAccumRef.current) >= 40) {
      const dir = wheelAccumRef.current > 0 ? 1 : -1;
      wheelAccumRef.current = 0;
      wheelLockUntilRef.current = now + 135;
      selectCard((selectedIndex + dir + portals.length) % portals.length);
    }
  };

  // Optional left-click drag across desktop stage
  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    dragStartXRef.current = e.clientX;
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartXRef.current === null) return;
    const dx = e.clientX - dragStartXRef.current;
    if (Math.abs(dx) >= 68) {
      dragStartXRef.current = e.clientX;
      selectCard(selectedIndex + (dx < 0 ? 1 : -1));
    }
  };

  const handleStagePointerUp = () => {
    dragStartXRef.current = null;
  };

  const renderIndex = mounted ? selectedIndex : DEFAULT_ACTIVE_INDEX;
  const renderMobile = mounted ? isMobile : false;

  if (renderMobile) {
    return (
      <MobileFannedDeck
        counts={counts}
        selectedIndex={renderIndex}
        onSelectIndex={selectCard}
        onOpen={openPortalFromElement}
        coarse={coarse}
        reduced={reduced}
      />
    );
  }

  // Desktop: True Symmetric 5-Card Interactive Hand
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={loadMotionFeatures} strict>
        <div
        onWheel={handleWheel}
        onPointerDown={handleStagePointerDown}
        onPointerMove={handleStagePointerMove}
        onPointerUp={handleStagePointerUp}
        onPointerLeave={handleStagePointerUp}
        className="relative mx-auto flex h-[428px] w-full max-w-[1260px] items-center justify-center"
        role="region"
        aria-label="Interactive 5-portal card hand"
      >
        {portals.map((portal, index) => {
          const isActive = index === renderIndex;
          const slotOffset = index - 2;
          const distFromActive = Math.abs(index - renderIndex);
          const spreadPush =
            index < renderIndex ? -34 : index > renderIndex ? 34 : 0;

          const x = slotOffset * 176 + spreadPush;
          const y = isActive
            ? -26
            : Math.abs(slotOffset) * Math.abs(slotOffset) * 11 + 10;
          const rotate = isActive ? 0 : slotOffset * 5.2;
          const scale = isActive ? 1.06 : Math.max(0.89, 1 - Math.abs(slotOffset) * 0.045);
          const zIndex = isActive ? 40 : 26 - distFromActive * 4;
          const opacity = isActive ? 1 : Math.max(0.76, 1 - distFromActive * 0.07);

          return (
            <m.div
              key={portal.id}
              ref={(el) => {
                cardRefs.current[index] = el;
              }}
              onMouseEnter={() => {
                if (!coarse && index !== renderIndex) {
                  selectCard(index);
                }
              }}
              style={{
                position: 'absolute',
                width: '256px',
                height: '334px',
                transformOrigin: '50% 145%',
                zIndex,
              }}
              initial={false}
              animate={{ x, y, rotate, scale, opacity }}
              transition={
                reduced
                  ? { duration: 0.01 }
                  : { type: 'spring', stiffness: 320, damping: 28, mass: 0.82 }
              }
            >
              <CardSurface
                portal={portal}
                isActive={isActive}
                counts={counts}
                coarse={coarse}
                reduced={reduced}
                onClick={(e) => {
                  if (isActive) {
                    openPortalFromElement(portal, e.currentTarget);
                  } else {
                    selectCard(index);
                  }
                }}
              />
            </m.div>
          );
        })}
      </div>
      </LazyMotion>
    </MotionConfig>
  );
}
