export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function isCoarsePointer(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(pointer: coarse)').matches;
}

export function getClampedDpr(maxDpr = 1.5): number {
  if (typeof window === 'undefined') return 1;
  return Math.min(window.devicePixelRatio || 1, maxDpr);
}

export interface ManagedLoop {
  start: () => void;
  stop: () => void;
  isRunning: () => boolean;
}

/**
 * Low-end safe requestAnimationFrame loop:
 * - Auto-pauses when tab is hidden
 * - Clamps delta time on resume to avoid simulation jumps
 */
export function createManagedLoop(onFrame: (dtMs: number, now: number) => void): ManagedLoop {
  let rafId: number | null = null;
  let lastTime = 0;
  let running = false;

  const tick = (now: number) => {
    if (!running) return;
    const rawDt = lastTime === 0 ? 16.67 : now - lastTime;
    const dt = Math.min(rawDt, 50); // clamp dt <= 50ms on resume
    lastTime = now;
    onFrame(dt, now);
    if (running) {
      rafId = window.requestAnimationFrame(tick);
    }
  };

  const handleVisibility = () => {
    if (document.hidden && rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
      lastTime = 0;
    } else if (!document.hidden && running && rafId === null) {
      lastTime = 0;
      rafId = window.requestAnimationFrame(tick);
    }
  };

  return {
    start() {
      if (running || typeof window === 'undefined') return;
      running = true;
      lastTime = 0;
      document.addEventListener('visibilitychange', handleVisibility);
      rafId = window.requestAnimationFrame(tick);
    },
    stop() {
      if (!running) return;
      running = false;
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibility);
      }
      if (rafId !== null && typeof window !== 'undefined') {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    },
    isRunning() {
      return running;
    },
  };
}
