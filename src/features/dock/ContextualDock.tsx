import React, { useEffect, useState } from 'react';
import { LazyMotion, m } from 'motion/react';
import { navigate } from 'astro:transitions/client';
import { TextMorph } from 'torph/react';
import { ArrowLeft, ArrowUpRight, Code2, Command as CommandIcon } from 'lucide-react';
import { loadMotionFeatures } from '@/lib/motion-features';
import { openCommandPalette } from '@/stores/command';
import { soundEngine } from '@/features/audio/sound-engine';

interface ProjectDockContext {
  slug: string;
  title: string;
  accent: string;
  live?: string;
  repo?: string;
  prevSlug?: string;
  nextSlug?: string;
}

const MAIN_LINKS = [
  { id: 'deck', label: 'Deck', mobileLabel: 'Deck', href: '/' },
  { id: 'projects', label: 'Projects', mobileLabel: 'Work', href: '/projects' },
  { id: 'lab', label: 'Lab', mobileLabel: 'Lab', href: '/lab' },
  { id: 'about', label: 'About', mobileLabel: 'About', href: '/about' },
  { id: 'now', label: 'Now', mobileLabel: 'Now', href: '/now' },
  { id: 'contact', label: 'Contact', mobileLabel: 'Mail', href: '/contact' },
] as const;

function readRouteContext(): { pathname: string; project: ProjectDockContext | null } {
  if (typeof window === 'undefined') {
    return { pathname: '/', project: null };
  }
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  const metaEl = document.getElementById('aquarise-dock-context');
  let project: ProjectDockContext | null = null;
  if (metaEl?.textContent) {
    try {
      project = JSON.parse(metaEl.textContent) as ProjectDockContext;
    } catch {
      project = null;
    }
  }
  return { pathname, project };
}

export function ContextualDock({ initialPath = '/' }: { initialPath?: string }) {
  const [pathname, setPathname] = useState(initialPath);
  const [projectCtx, setProjectCtx] = useState<ProjectDockContext | null>(null);

  useEffect(() => {
    const sync = () => {
      const next = readRouteContext();
      setPathname(next.pathname);
      setProjectCtx(next.project);
    };
    sync();
    document.addEventListener('astro:after-swap', sync);
    document.addEventListener('astro:page-load', sync);
    return () => {
      document.removeEventListener('astro:after-swap', sync);
      document.removeEventListener('astro:page-load', sync);
    };
  }, []);

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    if (href === pathname) return;
    soundEngine.playHoverTick(2);
    void navigate(href);
  };

  const activeMainId =
    pathname === '/'
      ? 'deck'
      : pathname.startsWith('/projects') || pathname.startsWith('/work')
        ? 'projects'
        : pathname.startsWith('/lab')
          ? 'lab'
          : pathname.startsWith('/about')
            ? 'about'
            : pathname.startsWith('/now') || pathname.startsWith('/notes')
              ? 'now'
              : pathname.startsWith('/contact')
                ? 'contact'
                : 'deck';

  const isProjectDetail = Boolean(projectCtx && pathname.startsWith('/work/'));

  return (
    <LazyMotion features={loadMotionFeatures} strict>
      <nav
        aria-label="Primary contextual navigation"
        style={{ viewTransitionName: 'global-dock' }}
        className="fixed bottom-4 left-1/2 z-40 max-w-[calc(100%-1rem)] -translate-x-1/2 sm:bottom-6"
      >
        <div className="dock-glass flex items-center gap-0.5 rounded-full border border-[var(--border-strong)] p-1 sm:gap-1 sm:p-1.5">
          {isProjectDetail && projectCtx ? (
            <div className="flex items-center gap-1">
              <a
                href="/projects"
                onClick={(e) => handleNav(e, '/projects')}
                className="btn-tactile inline-flex h-9 items-center gap-1.5 rounded-full px-3 meta-sm font-medium text-[var(--fg-secondary)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--fg-primary)]"
              >
                <ArrowLeft size={14} strokeWidth={2} />
                <TextMorph>Projects</TextMorph>
              </a>

              <span className="hidden h-4 w-px bg-[var(--border-hairline)] sm:inline-block" aria-hidden="true" />

              <span className="hidden max-w-[160px] truncate px-2 meta-sm font-semibold text-[var(--fg-primary)] sm:inline-block">
                <TextMorph>{projectCtx.title}</TextMorph>
              </span>

              {projectCtx.prevSlug && (
                <a
                  href={`/work/${projectCtx.prevSlug}`}
                  onClick={(e) => handleNav(e, `/work/${projectCtx.prevSlug}`)}
                  className="btn-tactile inline-flex h-9 items-center rounded-full px-2.5 meta-sm font-medium text-[var(--fg-secondary)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--fg-primary)]"
                >
                  Prev
                </a>
              )}

              {projectCtx.nextSlug && (
                <a
                  href={`/work/${projectCtx.nextSlug}`}
                  onClick={(e) => handleNav(e, `/work/${projectCtx.nextSlug}`)}
                  className="btn-tactile inline-flex h-9 items-center rounded-full px-2.5 meta-sm font-medium text-[var(--fg-secondary)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--fg-primary)]"
                >
                  Next
                </a>
              )}

              {projectCtx.repo && (
                <a
                  href={projectCtx.repo}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-tactile inline-flex h-9 items-center gap-1.5 rounded-full px-3 meta-sm font-medium text-[var(--fg-primary)] hover:bg-[var(--bg-surface-elevated)]"
                >
                  <Code2 size={14} strokeWidth={2} />
                  <span className="hidden sm:inline">Code</span>
                </a>
              )}

              {projectCtx.live && (
                <a
                  href={projectCtx.live}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-tactile inline-flex h-9 items-center gap-1 rounded-full px-3.5 meta-sm font-medium"
                  style={{
                    backgroundColor: projectCtx.accent,
                    color: '#FFFFFF',
                  }}
                >
                  <span>Live</span>
                  <ArrowUpRight size={14} strokeWidth={2} />
                </a>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {MAIN_LINKS.map((item) => {
                const isActive = activeMainId === item.id;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    onClick={(e) => handleNav(e, item.href)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`btn-tactile relative inline-flex h-11 shrink-0 items-center justify-center rounded-full px-2 meta-sm font-medium sm:h-9 sm:px-3.5 ${
                      isActive
                        ? 'text-[var(--fg-primary)]'
                        : 'text-[var(--fg-secondary)] hover:text-[var(--fg-primary)]'
                    }`}
                  >
                    {isActive && (
                      <m.span
                        layoutId="dock-active-pill"
                        transition={{ type: 'spring', bounce: 0, duration: 0.32 }}
                        className="absolute inset-0 -z-10 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)]"
                      />
                    )}
                    <span className="sm:hidden">{item.mobileLabel}</span>
                    <span className="hidden sm:inline">{item.label}</span>
                  </a>
                );
              })}
            </div>
          )}

          <span className="mx-0.5 h-4 w-px bg-[var(--border-hairline)]" aria-hidden="true" />

          <button
            type="button"
            onClick={() => {
              soundEngine.playHoverTick(4);
              openCommandPalette();
            }}
            aria-label="Open command palette (Ctrl+K)"
            className="btn-tactile inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full px-3 meta-sm font-medium sm:h-9"
            style={{
              backgroundColor: isProjectDetail && projectCtx ? projectCtx.accent : 'var(--accent)',
              color: 'var(--accent-fg)',
            }}
          >
            <CommandIcon size={13} strokeWidth={2.2} />
            <span className="font-mono-tech text-[13px]">K</span>
          </button>
        </div>
      </nav>
    </LazyMotion>
  );
}
