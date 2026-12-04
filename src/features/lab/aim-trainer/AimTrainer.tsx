import React, { useCallback, useEffect, useRef, useState } from 'react';
import { SafeNumberFlow as NumberFlow } from '@/components/ui/SafeNumberFlow';
import { RotateCcw, Play } from 'lucide-react';
import {
  computeAccuracy,
  computeAvgReactionMs,
  createInitialStats,
  evaluateApproachGrade,
  findHitTarget,
  getApproachRatio,
  spawnNonOverlappingTarget,
  type AimMode,
  type AimStats,
  type AimTarget,
} from './aim-engine';
import { createManagedLoop, getClampedDpr } from '@/lib/perf-governor';
import { soundEngine } from '@/features/audio/sound-engine';

interface FloatingMark {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
  createdAt: number;
}

const ROUND_SECONDS = 20;

export default function AimTrainer() {
  const [mode, setMode] = useState<AimMode>('gridshot');
  const [phase, setPhase] = useState<'idle' | 'playing' | 'done'>('idle');
  const [timeLeft, setTimeLeft] = useState<number>(ROUND_SECONDS);
  const [stats, setStats] = useState<AimStats>(() => createInitialStats());
  const [bestScore, setBestScore] = useState<number>(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const targetsRef = useRef<AimTarget[]>([]);
  const marksRef = useRef<FloatingMark[]>([]);
  const nextIdRef = useRef<number>(1);
  const statsRef = useRef<AimStats>(createInitialStats());
  const endTimeRef = useRef<number>(0);
  const modeRef = useRef<AimMode>(mode);
  const phaseRef = useRef<'idle' | 'playing' | 'done'>(phase);
  const loopRef = useRef<ReturnType<typeof createManagedLoop> | null>(null);

  modeRef.current = mode;
  phaseRef.current = phase;

  const storageKey = `aquarise:aim-best:${mode}`;

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(storageKey) || '0');
      setBestScore(Number.isFinite(saved) ? saved : 0);
    } catch {
      setBestScore(0);
    }
  }, [storageKey]);

  const getBounds = useCallback(() => {
    const el = containerRef.current;
    return {
      width: el ? el.clientWidth : 640,
      height: el ? el.clientHeight : 340,
    };
  }, []);

  const drawFrame = useCallback((now: number) => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;
    const dpr = getClampedDpr(1.5);

    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    // Subtle precision range grid
    const isLight = document.documentElement.dataset.theme === 'light';
    ctx.strokeStyle = isLight ? 'rgba(20,21,24,0.06)' : 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    for (let x = 40; x < width; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 40; y < height; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Center subtle crosshair
    ctx.strokeStyle = isLight ? 'rgba(20,21,24,0.14)' : 'rgba(255,255,255,0.12)';
    ctx.beginPath();
    ctx.moveTo(width / 2 - 8, height / 2);
    ctx.lineTo(width / 2 + 8, height / 2);
    ctx.moveTo(width / 2, height / 2 - 8);
    ctx.lineTo(width / 2, height / 2 + 8);
    ctx.stroke();

    // Update expired approach targets (osu! mode)
    if (phaseRef.current === 'playing' && modeRef.current === 'approach') {
      const kept: AimTarget[] = [];
      let expired = 0;
      for (const t of targetsRef.current) {
        if (now - t.spawnedAt > t.approachDurationMs + 220) {
          expired++;
          marksRef.current.push({
            id: nextIdRef.current++,
            x: t.x,
            y: t.y,
            text: 'MISS',
            color: '#EF4444',
            createdAt: now,
          });
        } else {
          kept.push(t);
        }
      }
      if (expired > 0) {
        targetsRef.current = kept;
        statsRef.current = {
          ...statsRef.current,
          misses: statsRef.current.misses + expired,
          combo: 0,
        };
        soundEngine.playMiss();
        setStats({ ...statsRef.current });
        const bounds = { width, height };
        while (targetsRef.current.length < 2) {
          targetsRef.current.push(
            spawnNonOverlappingTarget(
              nextIdRef.current++,
              targetsRef.current,
              bounds,
              now,
              27,
              1150
            )
          );
        }
      }
    }

    // Draw active targets
    const accent = isLight ? '#0484D1' : '#049AF4';
    for (const t of targetsRef.current) {
      if (modeRef.current === 'approach') {
        const ratio = getApproachRatio(t, now);
        const outerR = t.radius + ratio * 38;
        ctx.beginPath();
        ctx.arc(t.x, t.y, outerR, 0, Math.PI * 2);
        ctx.strokeStyle = isLight ? 'rgba(4,132,209,0.62)' : 'rgba(35,169,250,0.75)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Main crisp target circle
      ctx.beginPath();
      ctx.arc(t.x, t.y, t.radius, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.fill();

      // Inner precision ring
      ctx.beginPath();
      ctx.arc(t.x, t.y, t.radius * 0.45, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Center dot
      ctx.beginPath();
      ctx.arc(t.x, t.y, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
    }

    // Draw hit feedback marks
    marksRef.current = marksRef.current.filter((m) => now - m.createdAt < 420);
    ctx.font = '600 13px "JetBrains Mono Variable", monospace';
    ctx.textAlign = 'center';
    for (const m of marksRef.current) {
      const progress = (now - m.createdAt) / 420;
      ctx.globalAlpha = Math.max(0, 1 - progress);
      ctx.fillStyle = m.color;
      ctx.fillText(m.text, m.x, m.y - 12 - progress * 18);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }, []);

  const stopRound = useCallback(
    (finalStats?: AimStats) => {
      loopRef.current?.stop();
      targetsRef.current = [];
      phaseRef.current = 'done';
      setPhase('done');
      setTimeLeft(0);
      const s = finalStats ?? statsRef.current;
      if (s.hits > bestScore) {
        setBestScore(s.hits);
        try {
          localStorage.setItem(storageKey, String(s.hits));
        } catch {
          // ignore storage quota
        }
      }
      drawFrame(performance.now());
    },
    [bestScore, drawFrame, storageKey]
  );

  const startRound = useCallback(() => {
    loopRef.current?.stop();
    const now = performance.now();
    const bounds = getBounds();
    const freshStats = createInitialStats();
    statsRef.current = freshStats;
    setStats(freshStats);
    setTimeLeft(ROUND_SECONDS);
    marksRef.current = [];
    endTimeRef.current = now + ROUND_SECONDS * 1000;

    const initialCount = modeRef.current === 'gridshot' ? 3 : 2;
    const spawned: AimTarget[] = [];
    for (let i = 0; i < initialCount; i++) {
      spawned.push(
        spawnNonOverlappingTarget(
          nextIdRef.current++,
          spawned,
          bounds,
          now + i * 260,
          27,
          1150
        )
      );
    }
    targetsRef.current = spawned;
    phaseRef.current = 'playing';
    setPhase('playing');
    soundEngine.playLockIn();

    const loop = createManagedLoop((_dt, frameNow) => {
      const remaining = Math.max(0, (endTimeRef.current - frameNow) / 1000);
      setTimeLeft(Math.ceil(remaining));
      if (remaining <= 0) {
        stopRound(statsRef.current);
        return;
      }
      drawFrame(frameNow);
    });
    loopRef.current = loop;
    loop.start();
  }, [drawFrame, getBounds, stopRound]);

  useEffect(() => {
    drawFrame(performance.now());
    return () => {
      loopRef.current?.stop();
    };
  }, [drawFrame]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phaseRef.current !== 'playing') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const now = performance.now();

    const hit = findHitTarget(targetsRef.current, px, py);
    if (hit) {
      const reaction = Math.max(40, Math.round(now - hit.spawnedAt));
      const grade = modeRef.current === 'approach' ? evaluateApproachGrade(hit, now) : '300';
      const nextCombo = statsRef.current.combo + 1;
      statsRef.current = {
        ...statsRef.current,
        hits: statsRef.current.hits + 1,
        combo: nextCombo,
        maxCombo: Math.max(statsRef.current.maxCombo, nextCombo),
        totalReactionMs: statsRef.current.totalReactionMs + reaction,
        perfectHits: statsRef.current.perfectHits + (grade === '300' ? 1 : 0),
        goodHits: statsRef.current.goodHits + (grade === '100' ? 1 : 0),
      };
      soundEngine.playHitConfirm(nextCombo, grade === '300');
      marksRef.current.push({
        id: nextIdRef.current++,
        x: hit.x,
        y: hit.y,
        text: modeRef.current === 'approach' ? grade : `${reaction}ms`,
        color: grade === '300' ? '#10B981' : '#F59E0B',
        createdAt: now,
      });

      const remaining = targetsRef.current.filter((t) => t.id !== hit.id);
      const nextTarget = spawnNonOverlappingTarget(
        nextIdRef.current++,
        remaining,
        getBounds(),
        now,
        27,
        1150
      );
      targetsRef.current = [...remaining, nextTarget];
      setStats({ ...statsRef.current });
    } else {
      statsRef.current = {
        ...statsRef.current,
        misses: statsRef.current.misses + 1,
        combo: 0,
      };
      soundEngine.playMiss();
      marksRef.current.push({
        id: nextIdRef.current++,
        x: px,
        y: py,
        text: 'MISS',
        color: '#EF4444',
        createdAt: now,
      });
      setStats({ ...statsRef.current });
    }
  };

  const accuracy = computeAccuracy(stats);
  const avgMs = computeAvgReactionMs(stats);

  return (
    <div className="space-y-4">
      {/* Mode & Metric Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Aim trainer mode"
          className="inline-flex rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-1"
        >
          {(
            [
              { id: 'gridshot', label: 'FPS Gridshot' },
              { id: 'approach', label: 'osu! Approach' },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={mode === m.id}
              onClick={() => {
                loopRef.current?.stop();
                targetsRef.current = [];
                setMode(m.id);
                setPhase('idle');
                setTimeLeft(ROUND_SECONDS);
                setStats(createInitialStats());
                soundEngine.playHoverTick(m.id === 'gridshot' ? 1 : 3);
              }}
              className={`rounded-full px-3.5 py-1.5 meta-sm font-medium transition-colors duration-150 ${
                mode === m.id
                  ? 'bg-[var(--bg-surface-elevated)] text-[var(--fg-primary)]'
                  : 'text-[var(--fg-secondary)] hover:text-[var(--fg-primary)]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* Inline tabular telemetry strip — zero card soup */}
        <div className="flex flex-wrap items-center gap-4 font-mono-tech meta-sm tabular-nums text-[var(--fg-secondary)]">
          <span>
            Time <strong className="text-[var(--fg-primary)]"><NumberFlow value={timeLeft} />s</strong>
          </span>
          <span>
            Hits <strong className="text-[var(--fg-primary)]"><NumberFlow value={stats.hits} /></strong>
          </span>
          <span>
            Acc <strong className="text-[var(--fg-primary)]"><NumberFlow value={accuracy} />%</strong>
          </span>
          <span>
            Avg <strong className="text-[var(--fg-primary)]"><NumberFlow value={avgMs} />ms</strong>
          </span>
          <span>
            Best <strong className="text-[var(--accent)]"><NumberFlow value={bestScore} /></strong>
          </span>
        </div>
      </div>

      {/* Arena Canvas */}
      <div
        ref={containerRef}
        className="relative h-[320px] w-full overflow-hidden rounded-[16px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] sm:h-[360px]"
        style={{ contain: 'content' }}
      >
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          className="h-full w-full cursor-crosshair touch-none block"
        />

        {phase !== 'playing' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[var(--bg-canvas)]/75 p-6 text-center">
            <p className="page-heading text-[var(--fg-primary)]">
              {phase === 'done'
                ? `${stats.hits} hits at ${accuracy}% accuracy`
                : mode === 'gridshot'
                  ? 'FPS Gridshot precision range'
                  : 'osu! approach circle timing'}
            </p>
            <p className="body-copy text-[var(--fg-secondary)]">
              {phase === 'done'
                ? `Average reaction ${avgMs}ms with a max combo of ${stats.maxCombo}x.`
                : mode === 'gridshot'
                  ? 'Three targets stay active for 20 seconds. Click or tap cleanly to build speed.'
                  : 'Click targets as the outer approach circle meets the rim for 300 timing hits.'}
            </p>
            <button
              type="button"
              onClick={startRound}
              className="btn-tactile mt-1 inline-flex h-11 items-center gap-2 rounded-full px-5 meta-sm font-medium"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }}
            >
              {phase === 'done' ? <RotateCcw size={15} /> : <Play size={15} />}
              <span>{phase === 'done' ? 'Run again' : 'Start 20s round'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
