import { useEffect, useRef, useState } from 'react';
import { useStore } from '@nanostores/react';
import { PORTAL_CARDS } from '@/data/profile';
import { $activePortalIndex } from '@/stores/deck';
import { prefersReducedMotion } from '@/lib/perf-governor';

interface NodePt {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

/**
 * Subtle, purposeful Awwwards-grade ambient layer for the Home Deck ("/"):
 * - Ultra-light cursor-reactive constellation field (2D canvas, <=48 nodes, pauses when hidden)
 * - Soft ambient radial color shift synced to the currently active portal card
 * - Real-data bottom instrument corners on desktop (live WIB clock + cursor X/Y coordinates)
 */
export function HomeAtmosphere() {
  const activeIdx = useStore($activePortalIndex);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const coordRef = useRef<HTMLSpanElement | null>(null);
  const [clock, setClock] = useState('--:--:--');
  const [mounted, setMounted] = useState(false);

  const portal = PORTAL_CARDS[mounted ? activeIdx : 2] ?? PORTAL_CARDS[2];

  useEffect(() => {
    setMounted(true);

    const tickClock = () => {
      try {
        const t = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Jakarta',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }).format(new Date());
        setClock(t);
      } catch {
        setClock('UTC+7');
      }
    };
    tickClock();
    const clockId = window.setInterval(tickClock, 1000);

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || prefersReducedMotion()) {
      return () => window.clearInterval(clockId);
    }

    let w = window.innerWidth;
    let h = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let raf = 0;
    let nodes: NodePt[] = [];
    const mouse = { x: -9999, y: -9999, active: false };

    const getPalette = () => {
      const isLight = document.documentElement.dataset.theme === 'light';
      return {
        dot: isLight ? 'rgba(4, 132, 209, 0.34)' : 'rgba(35, 169, 250, 0.38)',
        line: isLight ? 'rgba(4, 132, 209,' : 'rgba(35, 169, 250,',
        cursorLine: isLight ? 'rgba(4, 132, 209,' : 'rgba(56, 189, 248,',
      };
    };

    let pal = getPalette();

    const seed = () => {
      const count = Math.min(46, Math.max(18, Math.round((w * h) / 28000)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
      }));
    };

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pal = getPalette();
      seed();
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const themeObs = new MutationObserver(() => {
      pal = getPalette();
    });
    themeObs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    const onPointerMove = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
      if (coordRef.current) {
        const px = String(Math.round(e.clientX)).padStart(4, '0');
        const py = String(Math.round(e.clientY)).padStart(4, '0');
        coordRef.current.textContent = `${px} X · ${py} Y`;
      }
    };

    const onPointerLeave = () => {
      mouse.active = false;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave, { passive: true });

    const LINK_DIST = 148;
    const MOUSE_DIST = 175;

    const frame = () => {
      if (!document.hidden) {
        ctx.clearRect(0, 0, w, h);

        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          n.x += n.vx;
          n.y += n.vy;

          if (n.x < 0 || n.x > w) n.vx *= -1;
          if (n.y < 0 || n.y > h) n.vy *= -1;

          // Subtle drift lean away from cursor
          if (mouse.active) {
            const dx = n.x - mouse.x;
            const dy = n.y - mouse.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 1 && dist < MOUSE_DIST) {
              const push = ((MOUSE_DIST - dist) / MOUSE_DIST) * 0.65;
              n.x += (dx / dist) * push;
              n.y += (dy / dist) * push;

              ctx.beginPath();
              ctx.moveTo(n.x, n.y);
              ctx.lineTo(mouse.x, mouse.y);
              ctx.strokeStyle = `${pal.cursorLine}${((1 - dist / MOUSE_DIST) * 0.22).toFixed(3)})`;
              ctx.lineWidth = 0.8;
              ctx.stroke();
            }
          }

          // Connect nearby ambient nodes
          for (let j = i + 1; j < nodes.length; j++) {
            const m = nodes[j];
            const dx = n.x - m.x;
            const dy = n.y - m.y;
            const d = Math.hypot(dx, dy);
            if (d < LINK_DIST) {
              ctx.beginPath();
              ctx.moveTo(n.x, n.y);
              ctx.lineTo(m.x, m.y);
              ctx.strokeStyle = `${pal.line}${((1 - d / LINK_DIST) * 0.12).toFixed(3)})`;
              ctx.lineWidth = 0.7;
              ctx.stroke();
            }
          }

          ctx.fillStyle = pal.dot;
          ctx.beginPath();
          ctx.arc(n.x, n.y, 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      raf = window.requestAnimationFrame(frame);
    };

    raf = window.requestAnimationFrame(frame);

    return () => {
      window.clearInterval(clockId);
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
      themeObs.disconnect();
    };
  }, []);

  return (
    <>
      {/* Cursor-reactive subtle constellation canvas behind the deck */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-0 h-full w-full"
        aria-hidden="true"
      />

      {/* Soft card-synced ambient glow directly behind the 5-card hand */}
      <div
        className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-500"
        style={{
          background: `radial-gradient(46% 42% at 50% 60%, ${portal.accent}1a, transparent 74%)`,
        }}
        aria-hidden="true"
      />

      {/* Real-data subtle instrument corners (desktop only, inspired by Haoqi Wen SOTD 2026) */}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 z-20 hidden items-center justify-between px-8 py-5 font-mono-tech text-[11px] tracking-[0.08em] text-[var(--fg-muted)] md:flex"
        aria-hidden="true"
      >
        <span className="tabular-nums">
          {`ID / UTC+7 · ${clock} · TASIKMALAYA`}
        </span>
        <span className="flex items-center gap-4 tabular-nums">
          <span ref={coordRef}>0000 X · 0000 Y</span>
          <span className="uppercase" style={{ color: portal.accent }}>
            {`[${portal.title}]`}
          </span>
        </span>
      </div>
    </>
  );
}
