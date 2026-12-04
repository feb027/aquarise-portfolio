export type AimMode = 'gridshot' | 'approach';
export type HitGrade = '300' | '100' | 'miss';

export interface AimTarget {
  id: number;
  x: number;
  y: number;
  radius: number;
  spawnedAt: number;
  /** Used in osu!-style approach mode: time in ms until approach ring closes */
  approachDurationMs: number;
}

export interface AimStats {
  hits: number;
  misses: number;
  combo: number;
  maxCombo: number;
  totalReactionMs: number;
  perfectHits: number;
  goodHits: number;
}

export interface ArenaBounds {
  width: number;
  height: number;
}

export function createInitialStats(): AimStats {
  return {
    hits: 0,
    misses: 0,
    combo: 0,
    maxCombo: 0,
    totalReactionMs: 0,
    perfectHits: 0,
    goodHits: 0,
  };
}

export function computeAccuracy(stats: AimStats): number {
  const total = stats.hits + stats.misses;
  if (total === 0) return 100;
  return Math.round((stats.hits / total) * 1000) / 10;
}

export function computeAvgReactionMs(stats: AimStats): number {
  if (stats.hits === 0) return 0;
  return Math.round(stats.totalReactionMs / stats.hits);
}

/**
 * Spawns a non-overlapping target safely inside padded arena bounds.
 * Ensures touch-friendly radius (>= 24px -> 48px+ diameter).
 */
export function spawnNonOverlappingTarget(
  id: number,
  existing: readonly AimTarget[],
  bounds: ArenaBounds,
  now: number,
  radius = 26,
  approachDurationMs = 1150,
  rng: () => number = Math.random
): AimTarget {
  const pad = radius + 18;
  const usableW = Math.max(40, bounds.width - pad * 2);
  const usableH = Math.max(40, bounds.height - pad * 2);

  for (let attempt = 0; attempt < 40; attempt++) {
    const x = pad + rng() * usableW;
    const y = pad + rng() * usableH;
    const overlaps = existing.some(
      (t) => Math.hypot(t.x - x, t.y - y) < t.radius + radius + 16
    );
    if (!overlaps) {
      return { id, x, y, radius, spawnedAt: now, approachDurationMs };
    }
  }

  return {
    id,
    x: pad + rng() * usableW,
    y: pad + rng() * usableH,
    radius,
    spawnedAt: now,
    approachDurationMs,
  };
}

/**
 * Checks whether a pointer click/tap hits any active target (prefers newest/topmost).
 */
export function findHitTarget(
  targets: readonly AimTarget[],
  px: number,
  py: number
): AimTarget | null {
  for (let i = targets.length - 1; i >= 0; i--) {
    const t = targets[i];
    if (Math.hypot(px - t.x, py - t.y) <= t.radius + 4) {
      return t;
    }
  }
  return null;
}

/**
 * Evaluates osu!-style timing grade based on remaining time until approach ring closes.
 */
export function evaluateApproachGrade(
  target: AimTarget,
  now: number
): HitGrade {
  const elapsed = now - target.spawnedAt;
  const delta = Math.abs(elapsed - target.approachDurationMs);
  if (delta <= 190) return '300';
  if (delta <= 420) return '100';
  return '100'; // clicking inside circle early still registers as a valid flick
}

/**
 * Returns remaining normalized approach ratio: 1 = just spawned (outer ring), 0 = exact hit moment.
 */
export function getApproachRatio(target: AimTarget, now: number): number {
  const elapsed = now - target.spawnedAt;
  return Math.max(0, 1 - elapsed / target.approachDurationMs);
}
