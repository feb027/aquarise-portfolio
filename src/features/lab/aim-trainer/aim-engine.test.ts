import { describe, expect, it } from 'vitest';
import {
  computeAccuracy,
  computeAvgReactionMs,
  createInitialStats,
  evaluateApproachGrade,
  findHitTarget,
  getApproachRatio,
  spawnNonOverlappingTarget,
} from './aim-engine';

describe('aim-engine', () => {
  it('spawns non-overlapping targets inside padded bounds', () => {
    const bounds = { width: 640, height: 360 };
    const t1 = spawnNonOverlappingTarget(1, [], bounds, 1000, 26);
    const t2 = spawnNonOverlappingTarget(2, [t1], bounds, 1000, 26);

    expect(t1.x).toBeGreaterThanOrEqual(44);
    expect(t1.x).toBeLessThanOrEqual(bounds.width - 44);
    expect(Math.hypot(t1.x - t2.x, t1.y - t2.y)).toBeGreaterThanOrEqual(68);
  });

  it('detects hits accurately and computes reaction/accuracy stats', () => {
    const targets = [
      { id: 1, x: 120, y: 120, radius: 26, spawnedAt: 1000, approachDurationMs: 1150 },
    ];
    expect(findHitTarget(targets, 125, 118)?.id).toBe(1);
    expect(findHitTarget(targets, 240, 240)).toBeNull();

    const stats = { ...createInitialStats(), hits: 8, misses: 2, totalReactionMs: 2240 };
    expect(computeAccuracy(stats)).toBe(80);
    expect(computeAvgReactionMs(stats)).toBe(280);
  });

  it('grades osu!-style approach timing cleanly', () => {
    const target = {
      id: 1,
      x: 200,
      y: 200,
      radius: 26,
      spawnedAt: 1000,
      approachDurationMs: 1150,
    };
    expect(getApproachRatio(target, 1000)).toBe(1);
    expect(getApproachRatio(target, 1575)).toBeCloseTo(0.5, 2);
    expect(evaluateApproachGrade(target, 2100)).toBe('300');
    expect(evaluateApproachGrade(target, 1800)).toBe('100');
  });
});
