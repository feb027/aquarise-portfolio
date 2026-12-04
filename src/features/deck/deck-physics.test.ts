import { describe, expect, it } from 'vitest';
import {
  applyNeighborBleed,
  computeCardPose,
  evaluateSwipeCommit,
  getMobileStackDepth,
  getShortestCircularRank,
  isWrapJump,
  shuffleItems,
} from './deck-physics';

describe('deck-physics', () => {
  it('computes shortest circular rank symmetrically for 5 cards', () => {
    expect(getShortestCircularRank(0, 2, 5)).toBe(-2);
    expect(getShortestCircularRank(1, 2, 5)).toBe(-1);
    expect(getShortestCircularRank(2, 2, 5)).toBe(0);
    expect(getShortestCircularRank(3, 2, 5)).toBe(1);
    expect(getShortestCircularRank(4, 2, 5)).toBe(2);
    expect(getShortestCircularRank(4, 0, 5)).toBe(-1);
    expect(getShortestCircularRank(3, 0, 5)).toBe(-2);
  });

  it('detects circular wrap jumps so cards tuck silently behind the deck', () => {
    expect(isWrapJump(-2, 2)).toBe(true);
    expect(isWrapJump(2, -2)).toBe(true);
    expect(isWrapJump(-1, 0)).toBe(false);
    expect(isWrapJump(0, 1)).toBe(false);
  });

  it('elevates active card and fans side cards without layout shifts', () => {
    const active = computeCardPose(0, false);
    const right = computeCardPose(1, false);
    const farLeft = computeCardPose(-2, false);

    expect(active.zIndex).toBeGreaterThan(right.zIndex);
    expect(right.zIndex).toBeGreaterThan(farLeft.zIndex);
    expect(active.rotate).toBe(0);
    expect(right.rotate).toBeGreaterThan(0);
    expect(farLeft.rotate).toBeLessThan(0);
  });

  it('produces vertical stacked poses on mobile with zero horizontal overflow', () => {
    const front = computeCardPose(0, true, false, getMobileStackDepth(2, 2, 5));
    const behind = computeCardPose(1, true, false, getMobileStackDepth(3, 2, 5));
    expect(front.x).toBe(0);
    expect(behind.x).toBe(0);
    expect(behind.y).toBeLessThan(front.y);
    expect(front.zIndex).toBeGreaterThan(behind.zIndex);
  });

  it('applies 20% force-coupled neighbor bleed without mutating original pose', () => {
    const base = computeCardPose(1, false);
    const nudged = applyNeighborBleed(base, 100, 1);
    expect(nudged.x).toBeCloseTo(base.x + 20, 4);
    expect(base.x).toBe(172);
  });

  it('distinguishes clean taps from velocity-committed swipes', () => {
    expect(evaluateSwipeCommit(2, -1, 10)).toBe('tap');
    expect(evaluateSwipeCommit(-95, 0, -50)).toBe('next');
    expect(evaluateSwipeCommit(-25, 0, -600)).toBe('next');
    expect(evaluateSwipeCommit(95, 0, 40)).toBe('prev');
    expect(evaluateSwipeCommit(24, 0, 10)).toBe('cancel');
  });

  it('shuffles without losing or duplicating elements', () => {
    const items = ['a', 'b', 'c', 'd', 'e'];
    const shuffled = shuffleItems(items, () => 0.37);
    expect(shuffled).toHaveLength(5);
    expect([...shuffled].sort()).toEqual(items);
  });
});
