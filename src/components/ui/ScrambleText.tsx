import { useCallback, useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '@/lib/perf-governor';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_-';

interface ScrambleTextProps {
  text: string;
  trigger?: 'hover' | 'change' | 'both';
  className?: string;
}

/**
 * Lightweight (<0.8 KB) tactical character-decode text animation.
 * Honors prefers-reduced-motion and auto-cancels timers cleanly on unmount.
 */
export function ScrambleText({ text, trigger = 'both', className = '' }: ScrambleTextProps) {
  const [display, setDisplay] = useState(text);
  const frameRef = useRef<number | null>(null);

  const runScramble = useCallback((target: string) => {
    if (prefersReducedMotion()) {
      setDisplay(target);
      return;
    }
    if (frameRef.current !== null) {
      window.cancelAnimationFrame(frameRef.current);
    }
    let iteration = 0;
    const step = () => {
      const next = target
        .split('')
        .map((ch, idx) => {
          if (ch === ' ' || ch === '·' || ch === '@' || ch === '.') return ch;
          if (idx < iteration) return target[idx];
          return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        })
        .join('');
      setDisplay(next);
      iteration += 0.65;
      if (iteration < target.length) {
        frameRef.current = window.requestAnimationFrame(step);
      } else {
        setDisplay(target);
        frameRef.current = null;
      }
    };
    frameRef.current = window.requestAnimationFrame(step);
  }, []);

  useEffect(() => {
    if (trigger === 'change' || trigger === 'both') {
      runScramble(text);
    } else {
      setDisplay(text);
    }
    return () => {
      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current);
      }
    };
  }, [text, trigger, runScramble]);

  return (
    <span
      className={className}
      onMouseEnter={trigger === 'hover' || trigger === 'both' ? () => runScramble(text) : undefined}
    >
      {display}
    </span>
  );
}
