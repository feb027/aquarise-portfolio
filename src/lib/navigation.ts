import { atom } from 'nanostores';
import { navigate } from 'astro:transitions/client';
import { soundEngine } from '@/features/audio/sound-engine';
import {
  getProjectThemeProfile,
  type ProjectThemeProfile,
} from '@/features/projects/project-themes';
import { prefersReducedMotion } from '@/lib/perf-governor';

export type NavDirection = 'enter' | 'deck' | 'next' | 'prev' | 'curtain';
export type PortalId = 'about' | 'lab' | 'projects' | 'now' | 'contact';

export interface ActiveCurtain {
  id: number;
  kind: 'portal-iris' | 'project-theme' | 'directional-next' | 'directional-prev' | 'deck-retract';
  href: string;
  title: string;
  subtitle?: string;
  accent: string;
  surfaceTint: string;
  originX: number;
  originY: number;
  portalId?: PortalId;
  projectProfile?: ProjectThemeProfile;
  phase: 'entering' | 'holding' | 'revealing';
}

export const $transitionCurtain = atom<ActiveCurtain | null>(null);

let seqId = 0;
let activeTimers: number[] = [];
let pendingPageLoadListener: (() => void) | null = null;

function clearTransitionLifecycle() {
  activeTimers.forEach((t) => window.clearTimeout(t));
  activeTimers = [];
  if (pendingPageLoadListener && typeof document !== 'undefined') {
    document.removeEventListener('astro:page-load', pendingPageLoadListener);
    pendingPageLoadListener = null;
  }
}

export function setNavDirection(dir: NavDirection) {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.navDir = dir;
  }
}

function runSynchronizedCurtain(
  config: Omit<ActiveCurtain, 'id' | 'phase'>,
  coverMs: number,
  minHoldMs: number,
  revealMs: number
) {
  if (typeof window === 'undefined' || prefersReducedMotion()) {
    setNavDirection('enter');
    void navigate(config.href);
    return;
  }

  clearTransitionLifecycle();
  const runId = ++seqId;
  setNavDirection('curtain');

  $transitionCurtain.set({
    ...config,
    id: runId,
    phase: 'entering',
  });

  const rafTimer = window.setTimeout(() => {
    const cur = $transitionCurtain.get();
    if (!cur || cur.id !== runId) return;
    $transitionCurtain.set({ ...cur, phase: 'holding' });
  }, 16);
  activeTimers.push(rafTimer);

  const navTimer = window.setTimeout(() => {
    const cur = $transitionCurtain.get();
    if (!cur || cur.id !== runId) return;

    let revealed = false;
    const startReveal = () => {
      if (revealed) return;
      revealed = true;
      if (pendingPageLoadListener) {
        document.removeEventListener('astro:page-load', pendingPageLoadListener);
        pendingPageLoadListener = null;
      }

      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          const latest = $transitionCurtain.get();
          if (!latest || latest.id !== runId) return;
          $transitionCurtain.set({ ...latest, phase: 'revealing' });

          const doneTimer = window.setTimeout(() => {
            const after = $transitionCurtain.get();
            if (after && after.id === runId) {
              $transitionCurtain.set(null);
            }
          }, revealMs + 40);
          activeTimers.push(doneTimer);
        });
      });
    };

    pendingPageLoadListener = startReveal;
    document.addEventListener('astro:page-load', startReveal, { once: true });

    const safetyTimer = window.setTimeout(startReveal, 900);
    activeTimers.push(safetyTimer);

    void navigate(config.href);
  }, coverMs + minHoldMs);

  activeTimers.push(navTimer);
}

/**
 * Expanding circular iris transition with unique animated SVG motif per portal card.
 */
export function openPortalWithIris(
  portalId: PortalId,
  href: string,
  title: string,
  accent: string,
  originXPercent = 50,
  originYPercent = 50
) {
  soundEngine.playPortalTransition(portalId);
  const subtitles: Record<PortalId, string> = {
    about: 'IDENTITY DOSSIER',
    lab: 'INTERACTIVE SANDBOX',
    projects: 'SELECTED WORKSPACE',
    now: 'WORKBENCH & NOTES',
    contact: 'DIRECT SIGNAL',
  };

  runSynchronizedCurtain(
    {
      kind: 'portal-iris',
      portalId,
      href,
      title,
      subtitle: subtitles[portalId],
      accent,
      surfaceTint: 'rgba(4, 154, 244, 0.14)',
      originX: originXPercent,
      originY: originYPercent,
    },
    360,
    180,
    400
  );
}

/**
 * Smooth directional wipe when moving Prev / Next via side arrows.
 */
export function navigateDirectionalWipe(
  href: string,
  title: string,
  dir: 'prev' | 'next',
  subtitle?: string
) {
  soundEngine.playDirectionalSwoosh(dir);
  runSynchronizedCurtain(
    {
      kind: dir === 'next' ? 'directional-next' : 'directional-prev',
      href,
      title,
      subtitle: subtitle ?? (dir === 'next' ? 'NEXT' : 'PREVIOUS'),
      accent: '#23A9FA',
      surfaceTint: 'rgba(4, 154, 244, 0.12)',
      originX: dir === 'next' ? 100 : 0,
      originY: 50,
    },
    320,
    110,
    360
  );
}

/**
 * Consistent unique deck-retract transition whenever returning to Home Deck (/) or parent index.
 */
export function returnToDeckWithTransition(href = '/', label = 'Card Deck') {
  soundEngine.playDeckGather();
  runSynchronizedCurtain(
    {
      kind: 'deck-retract',
      href,
      title: label,
      subtitle: href === '/' ? 'RETURNING TO DECK' : 'STEPPING BACK',
      accent: '#049AF4',
      surfaceTint: 'rgba(4, 154, 244, 0.13)',
      originX: 50,
      originY: 50,
    },
    340,
    150,
    380
  );
}

/**
 * Helper for simple programmatic links (notes, command palette).
 */
export function navigateWithDirection(href: string, dir: NavDirection, title = 'aquarise') {
  if (dir === 'deck') {
    returnToDeckWithTransition(href, href === '/' ? 'Card Deck' : title);
    return;
  }
  if (dir === 'next' || dir === 'prev') {
    navigateDirectionalWipe(href, title, dir);
    return;
  }
  setNavDirection(dir);
  soundEngine.playLockIn();
  void navigate(href);
}

/**
 * Unique per-project animated curtain transition synchronized strictly to Astro's page-load event.
 */
export function openProjectWithTransition(
  slug: string,
  title: string,
  accent?: string,
  coverStyle?: string
) {
  const profile = getProjectThemeProfile(slug, accent, coverStyle);
  soundEngine.playProjectPattern(profile.pattern);

  runSynchronizedCurtain(
    {
      kind: 'project-theme',
      href: `/work/${slug}`,
      title,
      subtitle: profile.transitionTag,
      accent: profile.accent,
      surfaceTint: profile.surfaceTint,
      originX: 50,
      originY: 50,
      projectProfile: profile,
    },
    380,
    240,
    420
  );
}
