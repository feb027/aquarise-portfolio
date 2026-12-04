import { useEffect, useRef, useState } from 'react';
import { soundEngine } from '@/features/audio/sound-engine';
import { prefersReducedMotion } from '@/lib/perf-governor';
import AimTrainer from './aim-trainer/AimTrainer';

type SandboxMode = 'strings' | 'orbs' | 'ribbon' | 'vectors' | 'ripple' | 'aim';

interface RibbonPt {
  x: number;
  y: number;
}

const STRING_NOTES = ['C4', 'Eb4', 'F4', 'G4', 'Bb4', 'C5', 'Eb5', 'F5', 'G5'];

interface ElasticString {
  baseY: number;
  displacement: number;
  velocity: number;
  pluckX: number;
  energy: number;
  wasAbove: boolean | null;
}

interface GravityOrb {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  hueMix: number;
}

interface GridNode {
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

const SANDBOX_MODES: { id: SandboxMode; label: string; hint: string }[] = [
  { id: 'strings', label: 'Elastic Strings', hint: 'Sweep cursor across strings to pluck pentatonic waves' },
  { id: 'orbs', label: 'Gravity Orbs', hint: 'Move to push · Hold click for black hole · Release to burst' },
  { id: 'ribbon', label: 'Kinetic Ribbon', hint: 'Glide smoothly for osu!-style elastic trail · Click to burst' },
  { id: 'vectors', label: 'Magnetic Field', hint: 'Move to bend compass vectors · Click for shockwave' },
  { id: 'ripple', label: 'Ripple Grid', hint: 'Glide across surface to push spring nodes' },
  { id: 'aim', label: 'FPS / osu! Aim', hint: 'Precision gridshot & approach-circle timing' },
];

export function LabSandbox() {
  const [mode, setMode] = useState<SandboxMode>('strings');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const modeRef = useRef<SandboxMode>('strings');
  modeRef.current = mode;

  useEffect(() => {
    if (mode === 'aim') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = prefersReducedMotion();
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = 0;

    const pointer = {
      x: width * 0.5,
      y: height * 0.5,
      speed: 0,
      inside: false,
      down: false,
    };

    let strings: ElasticString[] = [];
    let orbs: GravityOrb[] = [];
    let nodes: GridNode[] = [];
    const ribbon: RibbonPt[] = Array.from({ length: 24 }, () => ({ x: width * 0.5, y: height * 0.5 }));
    const waves: Shockwave[] = [];

    const readPalette = () => {
      const style = getComputedStyle(document.documentElement);
      const isLight = document.documentElement.dataset.theme === 'light';
      return {
        accent: style.getPropertyValue('--accent').trim() || '#049AF4',
        bright: style.getPropertyValue('--accent-bright').trim() || '#23A9FA',
        muted: style.getPropertyValue('--border-strong').trim() || 'rgba(255,255,255,0.2)',
        trailBg: isLight ? 'rgba(244, 244, 240, 0.24)' : 'rgba(19, 20, 23, 0.22)',
      };
    };

    let palette = readPalette();

    const buildScene = () => {
      // 9 full-screen elastic strings padded safely from header & bottom pill
      const padTop = 96;
      const padBot = 104;
      const usableH = Math.max(240, height - padTop - padBot);
      const stringCount = 9;
      strings = Array.from({ length: stringCount }, (_, i) => ({
        baseY: padTop + ((i + 0.5) / stringCount) * usableH,
        displacement: 0,
        velocity: 0,
        pluckX: width * 0.5,
        energy: 0,
        wasAbove: null,
      }));

      // 46 lightweight gravity orbs
      const orbCount = width < 640 ? 28 : 46;
      orbs = Array.from({ length: orbCount }, (_, i) => ({
        x: Math.random() * width,
        y: padTop + Math.random() * usableH,
        vx: (Math.random() - 0.5) * 2.2,
        vy: (Math.random() - 0.5) * 2.2,
        r: 4 + (i % 5) * 2.4,
        hueMix: (i % 3) / 2,
      }));

      // Adaptive grid spacing for locked 60fps on ThinkPad T450 / mobile
      const spacing = width < 640 ? 40 : 38;
      const cols = Math.max(8, Math.floor((width - 64) / spacing));
      const rows = Math.max(6, Math.floor((height - 170) / spacing));
      const ox = (width - (cols - 1) * spacing) / 2;
      const oy = (height - (rows - 1) * spacing) / 2;
      nodes = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const bx = ox + c * spacing;
          const by = oy + r * spacing;
          nodes.push({ baseX: bx, baseY: by, x: bx, y: by, vx: 0, vy: 0 });
        }
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(300, Math.floor(rect.width));
      height = Math.max(300, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      palette = readPalette();
      buildScene();
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const themeObs = new MutationObserver(() => {
      palette = readPalette();
    });
    themeObs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      if (pointer.inside) {
        pointer.speed = Math.min(52, Math.hypot(nx - pointer.x, ny - pointer.y));
      }
      pointer.x = nx;
      pointer.y = ny;
      pointer.inside = true;
    };

    const onPointerLeave = () => {
      pointer.inside = false;
      pointer.down = false;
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
      pointer.down = true;
      waves.push({ x: cx, y: cy, radius: 8, alpha: 0.9 });

      if (modeRef.current === 'strings') {
        let nearest = 0;
        let minD = Infinity;
        strings.forEach((s, i) => {
          const d = Math.abs(s.baseY - cy);
          if (d < minD) {
            minD = d;
            nearest = i;
          }
        });
        const t = strings[nearest];
        if (t) {
          t.velocity += (cy >= t.baseY ? 1 : -1) * 16;
          t.pluckX = cx;
          t.energy = 1;
          soundEngine.playSynthNote(nearest);
        }
      } else if (modeRef.current === 'vectors' || modeRef.current === 'ripple') {
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          const dx = n.x - cx;
          const dy = n.y - cy;
          const d = Math.hypot(dx, dy);
          if (d > 1 && d < 190) {
            const imp = (1 - d / 190) * 16;
            n.vx += (dx / d) * imp;
            n.vy += (dy / d) * imp;
          }
        }
        soundEngine.playHitConfirm(3, true);
      } else if (modeRef.current === 'orbs') {
        soundEngine.playLockIn();
      }
    };

    const onPointerUp = () => {
      if (pointer.down && modeRef.current === 'orbs') {
        // Supernova outward release burst when releasing gravity well
        for (let i = 0; i < orbs.length; i++) {
          const o = orbs[i];
          const dx = o.x - pointer.x;
          const dy = o.y - pointer.y;
          const d = Math.max(18, Math.hypot(dx, dy));
          if (d < 340) {
            const burst = ((340 - d) / 340) * 14;
            o.vx += (dx / d) * burst;
            o.vy += (dy / d) * burst;
          }
        }
        waves.push({ x: pointer.x, y: pointer.y, radius: 14, alpha: 1 });
        soundEngine.playHitConfirm(6, true);
      }
      pointer.down = false;
    };

    canvas.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerleave', onPointerLeave, { passive: true });
    canvas.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });

    const drawStrings = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < strings.length; i++) {
        const s = strings[i];
        if (pointer.inside && !reduced) {
          const isAbove = pointer.y < s.baseY;
          if (s.wasAbove !== null && s.wasAbove !== isAbove) {
            const dir = isAbove ? -1 : 1;
            const impulse = Math.max(7, Math.min(22, pointer.speed * 0.78));
            s.velocity += dir * impulse;
            s.pluckX = Math.max(60, Math.min(width - 60, pointer.x));
            s.energy = 1;
            soundEngine.playStringPluck(i, impulse / 22);
          }
          s.wasAbove = isAbove;
        }

        s.velocity += -0.15 * s.displacement;
        s.velocity *= 0.895;
        s.displacement += s.velocity;
        s.energy *= 0.945;

        const cpY = s.baseY + s.displacement * 1.65;
        ctx.beginPath();
        ctx.moveTo(0, s.baseY);
        ctx.quadraticCurveTo(s.pluckX, cpY, width, s.baseY);
        ctx.lineWidth = 1.4 + s.energy * 2.2;
        ctx.strokeStyle = s.energy > 0.08 ? palette.bright : palette.muted;
        ctx.globalAlpha = 0.4 + s.energy * 0.6;
        ctx.stroke();

        // Subtle pluck glow bead + note label on left margin
        if (s.energy > 0.1) {
          ctx.beginPath();
          ctx.arc(s.pluckX, s.baseY + s.displacement * 0.82, 3 + s.energy * 4, 0, Math.PI * 2);
          ctx.fillStyle = palette.bright;
          ctx.globalAlpha = s.energy * 0.85;
          ctx.fill();

          ctx.font = '11px monospace';
          ctx.fillStyle = palette.bright;
          ctx.globalAlpha = s.energy * 0.9;
          ctx.fillText(STRING_NOTES[i % STRING_NOTES.length], 22, s.baseY - 6);
        }
      }
      ctx.globalAlpha = 1;
    };

    const drawRibbon = () => {
      ctx.fillStyle = palette.trailBg;
      ctx.fillRect(0, 0, width, height);

      const targetX = pointer.inside ? pointer.x : width * 0.5 + Math.cos(performance.now() * 0.002) * 140;
      const targetY = pointer.inside ? pointer.y : height * 0.5 + Math.sin(performance.now() * 0.0028) * 80;

      ribbon[0].x += (targetX - ribbon[0].x) * 0.38;
      ribbon[0].y += (targetY - ribbon[0].y) * 0.38;

      for (let i = 1; i < ribbon.length; i++) {
        ribbon[i].x += (ribbon[i - 1].x - ribbon[i].x) * 0.42;
        ribbon[i].y += (ribbon[i - 1].y - ribbon[i].y) * 0.42;
      }

      for (let i = 1; i < ribbon.length; i++) {
        const t = 1 - i / ribbon.length;
        ctx.beginPath();
        ctx.moveTo(ribbon[i - 1].x, ribbon[i - 1].y);
        ctx.lineTo(ribbon[i].x, ribbon[i].y);
        ctx.strokeStyle = i < 6 ? palette.bright : palette.accent;
        ctx.lineWidth = Math.max(1.2, t * 14);
        ctx.lineCap = 'round';
        ctx.globalAlpha = t * 0.85;
        ctx.stroke();
      }

      // Crisp leading cursor ring
      ctx.beginPath();
      ctx.arc(ribbon[0].x, ribbon[0].y, 7, 0, Math.PI * 2);
      ctx.strokeStyle = palette.bright;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.95;
      ctx.stroke();
      ctx.globalAlpha = 1;
    };

    const drawOrbs = () => {
      // Soft motion trail fade instead of hard clear
      ctx.fillStyle = palette.trailBg;
      ctx.fillRect(0, 0, width, height);

      // Draw active gravity well ring while holding click
      if (pointer.down && pointer.inside) {
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 44, 0, Math.PI * 2);
        ctx.strokeStyle = palette.bright;
        ctx.lineWidth = 1.5;
        ctx.globalAlpha = 0.55;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 12, 0, Math.PI * 2);
        ctx.fillStyle = palette.bright;
        ctx.globalAlpha = 0.25;
        ctx.fill();
      }

      for (let i = 0; i < orbs.length; i++) {
        const o = orbs[i];

        if (pointer.inside && !reduced) {
          const dx = pointer.x - o.x;
          const dy = pointer.y - o.y;
          const dist = Math.max(18, Math.hypot(dx, dy));

          if (pointer.down) {
            // Pull into swirling gravity orbit
            const pull = Math.min(1.6, 260 / (dist * dist + 140)) * 5.2;
            const tangent = 0.36;
            o.vx += (dx / dist) * pull - (dy / dist) * pull * tangent;
            o.vy += (dy / dist) * pull + (dx / dist) * pull * tangent;
          } else if (dist < 150) {
            // Gentle repulsive wake on mouse glide
            const push = (1 - dist / 150) * (0.9 + pointer.speed * 0.04);
            o.vx -= (dx / dist) * push;
            o.vy -= (dy / dist) * push;
          }
        }

        // Elastic orb-to-orb repulsion (lightweight O(n^2) with n<=46 -> ~1000 ops/frame = 0.05ms)
        for (let j = i + 1; j < orbs.length; j++) {
          const b = orbs[j];
          const dx = b.x - o.x;
          const dy = b.y - o.y;
          const minD = o.r + b.r + 2;
          const dSq = dx * dx + dy * dy;
          if (dSq > 0.1 && dSq < 92 * 92) {
            // Subtle constellation tether when orbs orbit close together
            ctx.beginPath();
            ctx.moveTo(o.x, o.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = palette.bright;
            ctx.lineWidth = 0.7;
            ctx.globalAlpha = (1 - Math.sqrt(dSq) / 92) * 0.25;
            ctx.stroke();
          }
          if (dSq > 0.1 && dSq < minD * minD) {
            const d = Math.sqrt(dSq);
            const overlap = (minD - d) * 0.22;
            const nx = dx / d;
            const ny = dy / d;
            o.vx -= nx * overlap;
            o.vy -= ny * overlap;
            b.vx += nx * overlap;
            b.vy += ny * overlap;
          }
        }

        o.vx *= 0.985;
        o.vy *= 0.985;
        o.x += o.vx;
        o.y += o.vy;

        // Soft wall bounce
        if (o.x < o.r) { o.x = o.r; o.vx = Math.abs(o.vx) * 0.85; }
        if (o.x > width - o.r) { o.x = width - o.r; o.vx = -Math.abs(o.vx) * 0.85; }
        if (o.y < o.r + 64) { o.y = o.r + 64; o.vy = Math.abs(o.vy) * 0.85; }
        if (o.y > height - o.r - 82) { o.y = height - o.r - 82; o.vy = -Math.abs(o.vy) * 0.85; }

        const speed = Math.min(1, Math.hypot(o.vx, o.vy) / 10);
        ctx.beginPath();
        ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
        ctx.fillStyle = speed > 0.3 || o.hueMix > 0.5 ? palette.bright : palette.accent;
        ctx.globalAlpha = 0.42 + speed * 0.55;
        ctx.fill();

        // Crisp inner core highlight
        ctx.beginPath();
        ctx.arc(o.x - o.r * 0.25, o.y - o.r * 0.25, o.r * 0.3, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = 0.28 + speed * 0.35;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const drawVectors = () => {
      ctx.clearRect(0, 0, width, height);
      const maxInf = 220;
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const dx = pointer.inside ? pointer.x - n.baseX : Math.cos(n.baseX * 0.008) * 50;
        const dy = pointer.inside ? pointer.y - n.baseY : Math.sin(n.baseY * 0.008) * 50;
        const dist = Math.hypot(dx, dy);
        const angle = Math.atan2(dy, dx);
        const prox = pointer.inside ? Math.max(0, 1 - dist / maxInf) : 0;

        n.vx += (Math.cos(angle) - n.vx) * 0.17;
        n.vy += (Math.sin(angle) - n.vy) * 0.17;

        const len = 8 + prox * 12;
        ctx.beginPath();
        ctx.moveTo(n.baseX - n.vx * (len * 0.45), n.baseY - n.vy * (len * 0.45));
        ctx.lineTo(n.baseX + n.vx * (len * 0.55), n.baseY + n.vy * (len * 0.55));
        ctx.lineWidth = 1.2 + prox * 1.4;
        ctx.strokeStyle = prox > 0.12 ? palette.bright : palette.muted;
        ctx.globalAlpha = 0.34 + prox * 0.66;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    const drawRipple = () => {
      ctx.clearRect(0, 0, width, height);
      const rad = 140;
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (pointer.inside && !reduced) {
          const dx = pointer.x - n.x;
          const dy = pointer.y - n.y;
          const d = Math.hypot(dx, dy);
          if (d > 0.5 && d < rad) {
            const force = (1 - d / rad) * (4 + pointer.speed * 0.14);
            n.vx -= (dx / d) * force;
            n.vy -= (dy / d) * force;
          }
        }
        n.vx += (n.baseX - n.x) * 0.085;
        n.vy += (n.baseY - n.y) * 0.085;
        n.vx *= 0.84;
        n.vy *= 0.84;
        n.x += n.vx;
        n.y += n.vy;

        const disp = Math.hypot(n.x - n.baseX, n.y - n.baseY);
        const energy = Math.min(1, disp / 20);

        ctx.beginPath();
        ctx.arc(n.x, n.y, 1.9 + energy * 3.1, 0, Math.PI * 2);
        ctx.fillStyle = energy > 0.1 ? palette.bright : palette.muted;
        ctx.globalAlpha = 0.4 + energy * 0.6;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const drawWaves = () => {
      for (let i = waves.length - 1; i >= 0; i--) {
        const w = waves[i];
        w.radius += 7.5;
        w.alpha *= 0.92;
        if (w.alpha < 0.02) {
          waves.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
        ctx.strokeStyle = palette.bright;
        ctx.lineWidth = 1.6;
        ctx.globalAlpha = w.alpha;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    const frame = () => {
      if (!document.hidden) {
        pointer.speed *= 0.88;
        if (modeRef.current === 'strings') drawStrings();
        else if (modeRef.current === 'orbs') drawOrbs();
        else if (modeRef.current === 'ribbon') drawRibbon();
        else if (modeRef.current === 'vectors') drawVectors();
        else if (modeRef.current === 'ripple') drawRipple();
        drawWaves();
      }
      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      themeObs.disconnect();
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [mode]);

  const current = SANDBOX_MODES.find((m) => m.id === mode) ?? SANDBOX_MODES[0];

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden">
      {/* Full-Viewport Physics Canvas OR Centered Precision Aim Stage */}
      {mode === 'aim' ? (
        <div className="flex h-full w-full items-center justify-center px-5 pt-20 pb-24 sm:px-14">
          <div className="w-full max-w-[820px]">
            <AimTrainer />
          </div>
        </div>
      ) : (
        <canvas
          ref={canvasRef}
          className="block h-full w-full cursor-crosshair touch-none"
          aria-label={current.hint}
        />
      )}

      {/* Minimal Single-Row Scrollable Mode Switcher Pill (zero oval wrapping on mobile!) */}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex flex-col items-center gap-2 px-3 sm:bottom-5">
        <p className="hidden font-mono-tech text-[12px] text-[var(--fg-muted)] sm:block">
          {current.hint}
        </p>

        <div
          role="tablist"
          aria-label="Lab sandbox experiments"
          className="pointer-events-auto flex max-w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)]/92 p-1.5 backdrop-blur-md [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {SANDBOX_MODES.map((m, idx) => {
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
                className="btn-tactile h-9 shrink-0 rounded-full px-3.5 meta-sm font-medium whitespace-nowrap"
                style={{
                  backgroundColor: active ? 'var(--accent)' : 'transparent',
                  color: active ? 'var(--accent-fg)' : 'var(--fg-secondary)',
                }}
              >
                {m.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
