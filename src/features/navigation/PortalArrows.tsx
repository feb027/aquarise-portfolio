import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, LayoutGrid } from 'lucide-react';
import { PORTAL_CARDS } from '@/data/profile';
import { setActivePortalIndex } from '@/stores/deck';
import {
  navigateDirectionalWipe,
  openProjectWithTransition,
  returnToDeckWithTransition,
} from '@/lib/navigation';

interface SubNavNeighbor {
  href: string;
  label: string;
  slug?: string;
  accent?: string;
  coverStyle?: string;
}

export interface PageNavContext {
  kind: 'project' | 'note';
  backHref: string;
  backLabel: string;
  prev?: SubNavNeighbor;
  next?: SubNavNeighbor;
}

interface PortalArrowsProps {
  initialPath: string;
}

function normalizePath(path: string): string {
  return path.replace(/\/+$/, '') || '/';
}

function readPageNavContext(): PageNavContext | null {
  if (typeof document === 'undefined') return null;
  const el = document.getElementById('aquarise-nav-context');
  if (!el?.textContent) return null;
  try {
    return JSON.parse(el.textContent) as PageNavContext;
  } catch {
    return null;
  }
}

export function PortalArrows({ initialPath }: PortalArrowsProps) {
  const [pathname, setPathname] = useState(normalizePath(initialPath));
  const [subContext, setSubContext] = useState<PageNavContext | null>(null);

  useEffect(() => {
    const sync = () => {
      const nextPath = normalizePath(window.location.pathname);
      setPathname(nextPath);
      setSubContext(readPageNavContext());

      // Keep deck active card synced with the visited portal so returning to deck lands on it
      const portalIdx = PORTAL_CARDS.findIndex((p) => p.href === nextPath);
      if (portalIdx >= 0) {
        setActivePortalIndex(portalIdx);
      } else if (nextPath.startsWith('/work/')) {
        const projIdx = PORTAL_CARDS.findIndex((p) => p.id === 'projects');
        if (projIdx >= 0) setActivePortalIndex(projIdx);
      } else if (nextPath.startsWith('/notes/')) {
        const nowIdx = PORTAL_CARDS.findIndex((p) => p.id === 'now');
        if (nowIdx >= 0) setActivePortalIndex(nowIdx);
      }
    };

    sync();
    const onHomeLinkClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest('#aquarise-home-link');
      if (!target) return;
      e.preventDefault();
      if (normalizePath(window.location.pathname) === '/') {
        window.dispatchEvent(new CustomEvent('aquarise:recenter-deck'));
      } else {
        returnToDeckWithTransition('/', 'Card Deck');
      }
    };
    document.addEventListener('astro:page-load', sync);
    document.addEventListener('click', onHomeLinkClick);
    return () => {
      document.removeEventListener('astro:page-load', sync);
      document.removeEventListener('click', onHomeLinkClick);
    };
  }, []);

  const isHome = pathname === '/';
  const portalIndex = PORTAL_CARDS.findIndex((p) => p.href === pathname);

  const prevTarget: SubNavNeighbor | null = subContext?.prev
    ? subContext.prev
    : portalIndex >= 0
      ? {
          href: PORTAL_CARDS[(portalIndex - 1 + PORTAL_CARDS.length) % PORTAL_CARDS.length].href,
          label: PORTAL_CARDS[(portalIndex - 1 + PORTAL_CARDS.length) % PORTAL_CARDS.length].title,
        }
      : null;

  const nextTarget: SubNavNeighbor | null = subContext?.next
    ? subContext.next
    : portalIndex >= 0
      ? {
          href: PORTAL_CARDS[(portalIndex + 1) % PORTAL_CARDS.length].href,
          label: PORTAL_CARDS[(portalIndex + 1) % PORTAL_CARDS.length].title,
        }
      : null;

  const goTarget = (target: SubNavNeighbor, dir: 'prev' | 'next') => {
    if (subContext?.kind === 'project' && target.slug) {
      openProjectWithTransition(target.slug, target.label, target.accent, target.coverStyle);
      return;
    }
    const subtitle =
      subContext?.kind === 'note'
        ? dir === 'next'
          ? 'NEXT NOTE'
          : 'PREV NOTE'
        : dir === 'next'
          ? 'NEXT CARD'
          : 'PREV CARD';
    navigateDirectionalWipe(target.href, target.label, dir, subtitle);
  };

  const goBack = () => {
    if (subContext) {
      // Returning from a project/note to its parent index uses clean directional back-wipe (NOT 5-card deck motif!)
      navigateDirectionalWipe(subContext.backHref, subContext.backLabel, 'prev', 'BACK TO');
    } else {
      returnToDeckWithTransition('/', 'Card Deck');
    }
  };

  // Keyboard shortcuts when inside a card: [ / ] or Alt+Arrows to flip portals, Esc to return
  useEffect(() => {
    if (isHome) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if ((e.key === '[' || (e.altKey && e.key === 'ArrowLeft')) && prevTarget) {
        e.preventDefault();
        goTarget(prevTarget, 'prev');
      } else if ((e.key === ']' || (e.altKey && e.key === 'ArrowRight')) && nextTarget) {
        e.preventDefault();
        goTarget(nextTarget, 'next');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (isHome) return null;

  return (
    <>
      {/* Back Pill: Top-left on mobile (<640px, zero overlap with right icons!), Top-center on sm+ */}
      <div className="pointer-events-none fixed inset-x-0 top-4 z-30 flex justify-start px-5 sm:top-5 sm:justify-center sm:px-8">
        <button
          type="button"
          onClick={goBack}
          className="btn-tactile pointer-events-auto inline-flex h-11 items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)]/92 px-3.5 meta-sm font-medium text-[var(--fg-secondary)] backdrop-blur-md hover:border-[var(--accent)] hover:text-[var(--fg-primary)] sm:h-9"
          title={subContext ? `Back to ${subContext.backLabel}` : 'Back to Card Deck'}
        >
          {subContext ? (
            <ArrowLeft size={14} strokeWidth={2} className="text-[var(--accent-bright)]" />
          ) : (
            <LayoutGrid size={14} strokeWidth={1.9} className="text-[var(--accent-bright)]" />
          )}
          <span>{subContext ? subContext.backLabel : 'Deck'}</span>
        </button>
      </div>

      {/* Side Edge Arrows — visible from md (768px+), switches automatically to Prev/Next Project inside /work/[slug] */}
      {prevTarget && (
        <button
          type="button"
          onClick={() => goTarget(prevTarget, 'prev')}
          aria-label={`Previous ${subContext?.kind ?? 'portal'}: ${prevTarget.label}`}
          title={`Previous: ${prevTarget.label} ([)`}
          className="group fixed top-1/2 left-3 z-30 hidden -translate-y-1/2 items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)]/88 p-2.5 text-[var(--fg-secondary)] backdrop-blur-md transition-[padding,border-color,color] duration-200 hover:border-[var(--accent)] hover:pr-4 hover:text-[var(--fg-primary)] md:inline-flex lg:left-4"
        >
          <ArrowLeft
            size={16}
            strokeWidth={2}
            className="shrink-0 transition-transform duration-200 group-hover:-translate-x-0.5 group-hover:text-[var(--accent-bright)]"
          />
          <span className="max-w-0 overflow-hidden whitespace-nowrap text-left opacity-0 transition-[max-width,opacity] duration-200 group-hover:max-w-[170px] group-hover:opacity-100">
            <span className="block font-mono-tech text-[10px] uppercase tracking-[0.08em] text-[var(--fg-muted)]">
              {subContext?.kind === 'project'
                ? 'Prev project'
                : subContext?.kind === 'note'
                  ? 'Prev note'
                  : 'Prev card'}
            </span>
            <span className="block truncate meta-sm font-medium text-[var(--fg-primary)]">
              {prevTarget.label}
            </span>
          </span>
        </button>
      )}

      {nextTarget && (
        <button
          type="button"
          onClick={() => goTarget(nextTarget, 'next')}
          aria-label={`Next ${subContext?.kind ?? 'portal'}: ${nextTarget.label}`}
          title={`Next: ${nextTarget.label} (])`}
          className="group fixed top-1/2 right-3 z-30 hidden -translate-y-1/2 items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)]/88 p-2.5 text-[var(--fg-secondary)] backdrop-blur-md transition-[padding,border-color,color] duration-200 hover:border-[var(--accent)] hover:pl-4 hover:text-[var(--fg-primary)] md:inline-flex lg:right-4"
        >
          <span className="max-w-0 overflow-hidden whitespace-nowrap text-right opacity-0 transition-[max-width,opacity] duration-200 group-hover:max-w-[170px] group-hover:opacity-100">
            <span className="block font-mono-tech text-[10px] uppercase tracking-[0.08em] text-[var(--fg-muted)]">
              {subContext?.kind === 'project'
                ? 'Next project'
                : subContext?.kind === 'note'
                  ? 'Next note'
                  : 'Next card'}
            </span>
            <span className="block truncate meta-sm font-medium text-[var(--fg-primary)]">
              {nextTarget.label}
            </span>
          </span>
          <ArrowRight
            size={16}
            strokeWidth={2}
            className="shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[var(--accent-bright)]"
          />
        </button>
      )}

      {/* Inline Page-Bottom Prev / Next Rail (Mobile ONLY; omitted on fullscreen /lab) */}
      {(prevTarget || nextTarget) && pathname !== '/lab' && (
        <nav
          aria-label="Adjacent items"
          className="relative z-10 mx-auto mt-12 mb-8 flex w-full max-w-[1040px] items-center justify-between border-t border-[var(--border-hairline)] px-5 pt-6 pb-[env(safe-area-inset-bottom)] md:hidden"
        >
          {prevTarget ? (
            <button
              type="button"
              onClick={() => goTarget(prevTarget, 'prev')}
              className="group btn-tactile inline-flex min-h-11 items-center gap-2.5 text-left"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--fg-secondary)] transition-colors group-hover:border-[var(--accent)] group-hover:text-[var(--accent-bright)]">
                <ArrowLeft size={15} strokeWidth={2} />
              </span>
              <span className="flex flex-col">
                <span className="font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[var(--fg-muted)]">
                  {subContext?.kind === 'project'
                    ? 'Prev project'
                    : subContext?.kind === 'note'
                      ? 'Prev note'
                      : 'Prev'}
                </span>
                <span className="meta-sm font-semibold text-[var(--fg-primary)] group-hover:text-[var(--accent-bright)]">
                  {prevTarget.label}
                </span>
              </span>
            </button>
          ) : (
            <span />
          )}

          {nextTarget ? (
            <button
              type="button"
              onClick={() => goTarget(nextTarget, 'next')}
              className="group btn-tactile inline-flex min-h-11 items-center gap-2.5 text-right"
            >
              <span className="flex flex-col items-end">
                <span className="font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[var(--fg-muted)]">
                  {subContext?.kind === 'project'
                    ? 'Next project'
                    : subContext?.kind === 'note'
                      ? 'Next note'
                      : 'Next'}
                </span>
                <span className="meta-sm font-semibold text-[var(--fg-primary)] group-hover:text-[var(--accent-bright)]">
                  {nextTarget.label}
                </span>
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--fg-secondary)] transition-colors group-hover:border-[var(--accent)] group-hover:text-[var(--accent-bright)]">
                <ArrowRight size={15} strokeWidth={2} />
              </span>
            </button>
          ) : (
            <span />
          )}
        </nav>
      )}
    </>
  );
}
