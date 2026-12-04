export interface CardPose {
  x: number;
  y: number;
  rotate: number;
  scale: number;
  zIndex: number;
  opacity: number;
}

export const TAP_SLOP_PX = 5;
export const SWIPE_THRESHOLD_PX = 72;
export const SWIPE_VELOCITY_THRESHOLD = 420;
export const NEIGHBOR_BLEED_FACTOR = 0.2;

/**
 * Maps any card index to the shortest signed circular rank around activeIndex.
 * For 5 cards, returns values in [-2, -1, 0, 1, 2].
 */
export function getShortestCircularRank(
  index: number,
  activeIndex: number,
  total: number
): number {
  if (total <= 1) return 0;
  let diff = ((index - activeIndex) % total + total) % total;
  if (diff > total / 2) {
    diff -= total;
  }
  return diff;
}

/**
 * Forward stack depth for mobile vertical Apple-Wallet-style stack (0 = front card, 1..n-1 = behind).
 */
export function getMobileStackDepth(
  index: number,
  activeIndex: number,
  total: number
): number {
  if (total <= 1) return 0;
  return ((index - activeIndex) % total + total) % total;
}

/**
 * Detects when a card wraps across the circular seam (-2 <-> +2) so UI can tuck it
 * behind the deck without visibly flying across the viewport.
 */
export function isWrapJump(prevRank: number, nextRank: number): boolean {
  return Math.abs(nextRank - prevRank) > 2;
}

/**
 * Pure pose formula for the 5-card fanned deck (desktop) and vertical wallet stack (mobile).
 * Never mutates layout boxes; drives transform/opacity on the GPU compositor only.
 */
export function computeCardPose(
  rank: number,
  isMobile: boolean,
  isShuffling = false,
  mobileDepth?: number
): CardPose {
  const absRank = Math.abs(rank);

  if (isShuffling) {
    const side = rank === 0 ? 1 : Math.sign(rank);
    return {
      x: isMobile ? side * 18 : side * 54,
      y: -absRank * 6,
      rotate: side * (isMobile ? 4 : 10),
      scale: 0.96,
      zIndex: 25 - absRank,
      opacity: 0.95,
    };
  }

  if (isMobile) {
    const depth = mobileDepth ?? absRank;
    const clamped = Math.min(depth, 4);
    return {
      x: 0,
      y: 26 - clamped * 18,
      rotate: 0,
      scale: Math.max(0.82, 1 - clamped * 0.048),
      zIndex: 30 - clamped * 5,
      opacity: depth > 3 ? 0 : Math.max(0.58, 1 - clamped * 0.14),
    };
  }

  if (rank === 0) {
    return {
      x: 0,
      y: -14,
      rotate: 0,
      scale: 1.04,
      zIndex: 30,
      opacity: 1,
    };
  }

  if (absRank === 1) {
    return {
      x: rank * 172,
      y: 12,
      rotate: rank * 7.2,
      scale: 0.93,
      zIndex: 20,
      opacity: 0.96,
    };
  }

  return {
    x: rank * 158,
    y: 42,
    rotate: rank * 12.8,
    scale: 0.84,
    zIndex: 10,
    opacity: absRank > 2 ? 0 : 0.82,
  };
}

/**
 * Force-coupled neighbor bleed: dragging the active card nudges adjacent cards by 0.2^distance.
 */
export function applyNeighborBleed(
  pose: CardPose,
  activeDragX: number,
  distance: number,
  isMobile = false
): CardPose {
  if (distance === 0 || activeDragX === 0) return pose;
  const clampedDrag = Math.max(-180, Math.min(180, activeDragX));
  if (isMobile) {
    // On vertical wallet stack, dragging front card subtly lifts the next card up into readiness
    const progress = Math.min(1, Math.abs(clampedDrag) / 140);
    const liftFactor = distance === 1 ? 1 : 0.35;
    return {
      ...pose,
      y: pose.y + progress * 10 * liftFactor,
      scale: pose.scale + progress * 0.025 * liftFactor,
    };
  }
  const factor = Math.pow(NEIGHBOR_BLEED_FACTOR, distance);
  return {
    ...pose,
    x: pose.x + clampedDrag * factor,
    rotate: pose.rotate + (clampedDrag / 28) * factor,
  };
}

export type SwipeOutcome = 'next' | 'prev' | 'tap' | 'cancel';

/**
 * Evaluates pointer release gesture with velocity-blended commit power and tap protection.
 */
export function evaluateSwipeCommit(
  offsetX: number,
  offsetY: number,
  velocityX: number
): SwipeOutcome {
  const totalMove = Math.hypot(offsetX, offsetY);
  if (totalMove < TAP_SLOP_PX) {
    return 'tap';
  }

  const power = offsetX + velocityX * 0.2;
  if (power < -SWIPE_THRESHOLD_PX || velocityX < -SWIPE_VELOCITY_THRESHOLD) {
    return 'next';
  }
  if (power > SWIPE_THRESHOLD_PX || velocityX > SWIPE_VELOCITY_THRESHOLD) {
    return 'prev';
  }
  return 'cancel';
}

/**
 * Pure Fisher-Yates shuffle returning a new array (never mutates input).
 */
export function shuffleItems<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
