import { useEffect, useRef, useState } from 'react';
import { soundEngine } from '@/features/audio/sound-engine';
import { prefersReducedMotion } from '@/lib/perf-governor';

type FieldMode = 'strings' | 'vectors' | 'ripple';

interface ElasticString {
  baseY: number;
  displacement: number;
  velocity: number;
  pluckX: number;
  energy: number;
  wasAbove: boolean | null;
}

interface RippleNode {
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  alpha: number;
}

const MODES: { id: FieldMode; label: string; hint: string }[] = [
  { id: 'strings', label: 'Elastic Strings', hint: 'Sweep cursor across the strings to pluck pentatonic waves' },
  { id: 'vectors', label: 'Magnetic Field', hint: 'Move cursor to bend the compass field · click for pulse wave' },
  { id: 'ripple', label: 'Ripple Grid', hint: 'Glide across the surface to push elastic spring nodes' },
];

export function KineticFieldCanvas() {
  const [mode, setMode] = useState<FieldMode>('strings');
  const [pluckCount, setPluckCount] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const modeRef = useRef<FieldMode>('strings');
  modeRef.current = mode;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = prefersReducedMotion();
    let width = 800;
    let height = 300;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = 0;
    let isVisible = true;

    const pointer = {
      x: -999,
      y: -999,
      prevX: -999,
      prevY: -999,
      speed: 0,
      inside: false,
    };

    let strings: ElasticString[] = [];
    let nodes: RippleNode[] = [];
    const waves: Shockwave[] = [];

    const readColors = () => {
      const style = getComputedStyle(document.documentElement);
      return {
        accent: style.getPropertyValue('--accent').trim() || '#049AF4',
        bright: style.getPropertyValue('--accent-bright').trim() || '#23A9FA',
        muted: style.getPropertyValue('--border-strong').trim() || 'rgba(255,255,255,0.2)',
      };
    };

    let colors = readColors();

    const buildGeometry = () => {
      const count = 7;
      strings = Array.from({ length: count }, (_, i) => ({
        baseY: ((i + 1) / (count + 1)) * height,
        displacement: 0,
        velocity: 0,
        pluckX: width * 0.5,
        energy: 0,
        wasAbove: null,
      }));

      // Keep node count lean for locked 60fps on Intel HD 5500 & mid-tier Android
      const spacing = width < 560 ? 34 : 30;
      const cols = Math.max(8, Math.floor(width / spacing));
      const rows = Math.max(5, Math.floor(height / spacing));
      const offsetX = (width - (cols - 1) * spacing) / 2;
      const offsetY = (height - (rows - 1) * spacing) / 2;

      nodes = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const bx = offsetX + c * spacing;
          const by = offsetY + r * spacing;
          nodes.push({ baseX: bx, baseY: by, x: bx, y: by, vx: 0, vy: 0 });
        }
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(280, Math.floor(rect.width));
      height = Math.max(220, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      colors = readColors();
      buildGeometry();
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const themeObs = new MutationObserver(() => {
      colors = readColors();
    });
    themeObs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(canvas);

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      if (pointer.inside) {
        const dx = nx - pointer.x;
        const dy = ny - pointer.y;
        pointer.speed = Math.min(48, Math.hypot(dx, dy));
      }
      pointer.prevX = pointer.x;
      pointer.prevY = pointer.y;
      pointer.x = nx;
      pointer.y = ny;
      pointer.inside = true;
    };

    const onPointerLeave = () => {
      pointer.inside = false;
      pointer.speed = 0;
      strings.forEach((s) => {
        s.wasAbove = null;
      });
    };

    const onPointerDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      pointer.x = cx;
      pointer.y = cy;
      pointer.inside = true;

      waves.push({ x: cx, y: cy, radius: 6, alpha: 0.9 });

      if (modeRef.current === 'strings') {
        // Pluck nearest string cleanly on click/tap
        let nearestIdx = 0;
        let minDist = Infinity;
        strings.forEach((s, i) => {
          const d = Math.abs(s.baseY - cy);
          if (d < minDist) {
            minDist = d;
            nearestIdx = i;
          }
        });
        const target = strings[nearestIdx];
        if (target) {
          target.velocity += (cy >= target.baseY ? 1 : -1) * 14;
          target.pluckX = cx;
          target.energy = 1;
          soundEngine.playSynthNote(nearestIdx);
          setPluckCount((c) => c + 1);
        }
      } else {
        // Push ripple nodes outward
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          const dx = n.x - cx;
          const dy = n.y - cy;
          const dist = Math.hypot(dx, dy);
          if (dist > 1 && dist < 150) {
            const impulse = (1 - dist / 150) * 14;
            n.vx += (dx / dist) * impulse;
            n.vy += (dy / dist) * impulse;
          }
        }
        soundEngine.playHitConfirm(2, true);
      }
    };

    canvas.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerleave', onPointerLeave, { passive: true });
    canvas.addEventListener('pointerdown', onPointerDown, { passive: true });

    const drawStrings = () => {
      for (let i = 0; i < strings.length; i++) {
        const s = strings[i];

        // Detect pointer crossing this string
        if (pointer.inside && !reduced) {
          const isAbove = pointer.y < s.baseY;
          if (s.wasAbove !== null && s.wasAbove !== isAbove) {
            const dir = isAbove ? -1 : 1;
            const impulse = Math.max(6, Math.min(20, pointer.speed * 0.72));
            s.velocity += dir * impulse;
            s.pluckX = Math.max(40, Math.min(width - 40, pointer.x));
            s.energy = 1;
            soundEngine.playStringPluck(i, impulse / 20);
            setPluckCount((c) => c + 1);
          }
          s.wasAbove = isAbove;
        }

        // Hooke's law spring-damper
        const k = 0.16;
        const damping = 0.89;
        s.velocity += -k * s.displacement;
        s.velocity *= damping;
        s.displacement += s.velocity;
        s.energy *= 0.94;

        ctx.beginPath();
        ctx.moveTo(0, s.baseY);
        const cpY = s.baseY + s.displacement * 1.45;
        ctx.quadraticCurveTo(s.pluckX, cpY, width, s.baseY);

        ctx.lineWidth = 1.3 + s.energy * 1.6;
        ctx.strokeStyle = s.energy > 0.08 ? colors.bright : colors.muted;
        ctx.globalAlpha = 0.45 + s.energy * 0.55;
        ctx.stroke();

        // Anchor pins
        ctx.globalAlpha = 0.6;
        ctx.fillStyle = s.energy > 0.15 ? colors.bright : colors.muted;
        ctx.beginPath();
        ctx.arc(6, s.baseY, 2.2, 0, Math.PI * 2);
        ctx.arc(width - 6, s.baseY, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const drawVectors = () => {
      const maxInfluence = 175;
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const dx = pointer.inside ? pointer.x - n.baseX : Math.cos(n.baseX * 0.01) * 40;
        const dy = pointer.inside ? pointer.y - n.baseY : Math.sin(n.baseY * 0.01) * 40;
        const dist = Math.hypot(dx, dy);
        const angle = Math.atan2(dy, dx);
        const prox = pointer.inside ? Math.max(0, 1 - dist / maxInfluence) : 0;

        // Smooth angular lerp via vx/vy as directional vector
        const targetX = Math.cos(angle);
        const targetY = Math.sin(angle);
        n.vx += (targetX - n.vx) * 0.18;
        n.vy += (targetY - n.vy) * 0.18;

        const len = 7 + prox * 9;
        ctx.beginPath();
        ctx.moveTo(n.baseX - n.vx * (len * 0.45), n.baseY - n.vy * (len * 0.45));
        ctx.lineTo(n.baseX + n.vx * (len * 0.55), n.baseY + n.vy * (len * 0.55));
        ctx.lineWidth = 1.2 + prox * 1.1;
        ctx.strokeStyle = prox > 0.12 ? colors.bright : colors.muted;
        ctx.globalAlpha = 0.35 + prox * 0.65;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    const drawRipple = () => {
      const radius = 115;
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (pointer.inside && !reduced) {
          const dx = pointer.x - n.x;
          const dy = pointer.y - n.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 0.5 && dist < radius) {
            const force = (1 - dist / radius) * (3.5 + pointer.speed * 0.12);
            n.vx -= (dx / dist) * force;
            n.vy -= (dy / dist) * force;
          }
        }

        // Spring back to base coordinate
        n.vx += (n.baseX - n.x) * 0.085;
        n.vy += (n.baseY - n.y) * 0.085;
        n.vx *= 0.84;
        n.vy *= 0.84;
        n.x += n.vx;
        n.y += n.vy;

        const disp = Math.hypot(n.x - n.baseX, n.y - n.baseY);
        const energy = Math.min(1, disp / 18);

        ctx.beginPath();
        ctx.arc(n.x, n.y, 1.8 + energy * 2.4, 0, Math.PI * 2);
        ctx.fillStyle = energy > 0.1 ? colors.bright : colors.muted;
        ctx.globalAlpha = 0.42 + energy * 0.58;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const drawWaves = () => {
      for (let i = waves.length - 1; i >= 0; i--) {
        const w = waves[i];
        w.radius += 6.5;
        w.alpha *= 0.92;
        if (w.alpha < 0.02) {
          waves.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
        ctx.strokeStyle = colors.bright;
        ctx.lineWidth = 1.5;
        ctx.globalAlpha = w.alpha;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    const frame = () => {
      if (isVisible && !document.hidden) {
        ctx.clearRect(0, 0, width, height);
        pointer.speed *= 0.88;

        if (modeRef.current === 'strings') {
          drawStrings();
        } else if (modeRef.current === 'vectors') {
          drawVectors();
        } else {
          drawRipple();
        }
        drawWaves();
      }
      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      themeObs.disconnect();
      io.disconnect();
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  const currentMode = MODES.find((m) => m.id === mode) ?? MODES[0];

  return (
    <section aria-label="Interactive mouse physics canvas" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Physics field mode" className="inline-flex flex-wrap gap-1.5">
          {MODES.map((m, idx) => {
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setMode(m.id);
                  soundEngine.playHoverTick(idx);
                }}
                className="btn-tactile h-9 rounded-full border px-3.5 meta-sm font-medium"
                style={{
                  borderColor: active ? 'var(--accent)' : 'var(--border-hairline)',
                  backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                  color: active ? 'var(--accent-bright)' : 'var(--fg-secondary)',
                }}
              >
                {m.label}
              </button>
            );
          })}
        </div>

        <span className="font-mono-tech text-[12px] tabular-nums text-[var(--fg-muted)]">
          {mode === 'strings' ? `${pluckCount} plucks` : '60 FPS 2D Canvas'}
        </span>
      </div>

      <div className="relative overflow-hidden border-y border-[var(--border-hairline)] bg-[var(--bg-surface)]/35">
        <canvas
          ref={canvasRef}
          className="block h-[270px] w-full cursor-crosshair touch-none sm:h-[310px]"
          aria-label={currentMode.hint}
        />
        <div className="pointer-events-none absolute right-3 bottom-2.5 font-mono-tech text-[11px] text-[var(--fg-muted)]">
          {currentMode.hint}
        </div>
      </div>
    </section>
  );
}
