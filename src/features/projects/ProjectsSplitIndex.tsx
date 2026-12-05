import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LazyMotion, MotionConfig, m, useMotionValue, useSpring } from 'motion/react';
import { ArrowUpRight, LayoutGrid, List, Search } from 'lucide-react';
import { loadMotionFeatures } from '@/lib/motion-features';
import { ProjectArtwork, type CoverStyle } from '@/components/ui/ProjectArtwork';
import { soundEngine } from '@/features/audio/sound-engine';
import { openProjectWithTransition } from '@/lib/navigation';
import { FILTER_PROJECTS_EVENT } from '@/features/agent/webmcp';
import { getProjectThemeProfile } from './project-themes';

export interface ProjectSummaryItem {
  slug: string;
  title: string;
  tagline: string;
  year: number;
  category: 'web' | 'systems' | 'gaming' | 'ai' | 'hardware';
  featured: boolean;
  role: string;
  stack: string[];
  coverStyle: CoverStyle;
  theme: {
    accent: string;
    accentFg: string;
    surfaceTint: string;
    mood: string;
  };
  highlights: string[];
  previewImage?: string;
}

interface ProjectsSplitIndexProps {
  projects: ProjectSummaryItem[];
}

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'web', label: 'Web' },
  { id: 'systems', label: 'Systems' },
  { id: 'ai', label: 'AI' },
  { id: 'hardware', label: 'Hardware' },
  { id: 'gaming', label: 'Gaming' },
] as const;

type ViewMode = 'index' | 'gallery';

export function ProjectsSplitIndex({ projects }: ProjectsSplitIndexProps) {
  const [category, setCategory] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('index');
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [canHover, setCanHover] = useState(false);

  // Spring cursor-follow coordinates & velocity tilt for Awwwards floating preview
  const rawX = useMotionValue(-400);
  const rawY = useMotionValue(-400);
  const rawRot = useMotionValue(0);
  const previewX = useSpring(rawX, { stiffness: 250, damping: 27, mass: 0.45 });
  const previewY = useSpring(rawY, { stiffness: 250, damping: 27, mass: 0.45 });
  const previewRot = useSpring(rawRot, { stiffness: 180, damping: 20, mass: 0.5 });
  const lastXRef = useRef<number | null>(null);

  useEffect(() => {
    setCanHover(window.matchMedia('(hover: hover) and (pointer: fine)').matches);
  }, []);

  useEffect(() => {
    const onExternalFilter = (event: Event) => {
      const detail = (event as CustomEvent<{ category?: string; query?: string }>).detail;
      if (!detail) return;
      if (typeof detail.category === 'string') setCategory(detail.category);
      if (typeof detail.query === 'string') setQuery(detail.query);
    };
    window.addEventListener(FILTER_PROJECTS_EVENT, onExternalFilter);
    return () => window.removeEventListener(FILTER_PROJECTS_EVENT, onExternalFilter);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.stack.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [projects, category, query]);

  const activeProject = useMemo(
    () => (hoveredSlug ? filtered.find((p) => p.slug === hoveredSlug) ?? null : null),
    [filtered, hoveredSlug]
  );

  const activeProfile = activeProject
    ? getProjectThemeProfile(activeProject.slug, activeProject.theme.accent, activeProject.coverStyle)
    : null;

  const openProject = (proj: ProjectSummaryItem) => {
    openProjectWithTransition(proj.slug, proj.title, proj.theme.accent, proj.coverStyle);
  };

  const handleListPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!canHover) return;
    const cardW = 320;
    const cardH = 212;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // Position beside cursor with smart edge clamping so it never blocks the hovered title
    let targetX = e.clientX + 28;
    if (targetX + cardW > vw - 24) {
      targetX = e.clientX - cardW - 28;
    }
    const targetY = Math.max(84, Math.min(vh - cardH - 24, e.clientY - cardH * 0.48));

    rawX.set(targetX);
    rawY.set(targetY);

    if (lastXRef.current !== null) {
      const vx = e.clientX - lastXRef.current;
      rawRot.set(Math.max(-4.5, Math.min(4.5, vx * 0.14)));
    }
    lastXRef.current = e.clientX;
  };

  const handleListPointerLeave = () => {
    setHoveredSlug(null);
    rawRot.set(0);
    lastXRef.current = null;
  };

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={loadMotionFeatures} strict>
      {/* Subtle ambient tint reacting only while a project is hovered */}
      <div
        className="project-ambient-wash"
        style={{
          ['--project-tint' as string]: activeProject?.theme.surfaceTint ?? 'transparent',
          opacity: activeProject ? 1 : 0,
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 space-y-6">
        {/* Compact Filter + Search + Index/Gallery View Switcher */}
        <div className="flex flex-col gap-3 border-y border-[var(--border-hairline)] py-3.5 md:flex-row md:items-center md:justify-between">
          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="flex flex-nowrap items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setCategory(cat.id);
                    setHoveredSlug(null);
                    soundEngine.playHoverTick(1);
                  }}
                  className={`relative shrink-0 rounded-full px-3.5 py-2.5 meta-sm font-medium transition-colors duration-150 sm:py-1.5 ${
                    active
                      ? 'text-[var(--fg-primary)]'
                      : 'text-[var(--fg-secondary)] hover:text-[var(--fg-primary)]'
                  }`}
                >
                  {active && (
                    <m.span
                      layoutId="proj-filter-pill"
                      transition={{ type: 'spring', bounce: 0, duration: 0.26 }}
                      className="absolute inset-0 rounded-full border border-[var(--accent)]/40 bg-[var(--accent-soft)]"
                    />
                  )}
                  <span className="relative z-10">{cat.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5">
            <label className="relative flex flex-1 items-center md:w-48">
              <Search
                size={14}
                className="pointer-events-none absolute left-3 text-[var(--fg-muted)]"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search..."
                className="h-10 w-full rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] pr-3 pl-8 text-[16px] text-[var(--fg-primary)] placeholder:text-[var(--fg-muted)] focus:border-[var(--accent)] focus:outline-none sm:h-9 sm:text-[13px]"
              />
            </label>

            {/* View Switcher: Kinetic Index vs Visual Gallery */}
            <div
              role="group"
              aria-label="Project layout view"
              className="inline-flex shrink-0 items-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-0.5"
            >
              {(
                [
                  { id: 'index', label: 'Index', Icon: List },
                  { id: 'gallery', label: 'Gallery', Icon: LayoutGrid },
                ] as const
              ).map(({ id, label, Icon }) => {
                const active = viewMode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setViewMode(id);
                      setHoveredSlug(null);
                      soundEngine.playSwitch(id === 'gallery');
                    }}
                    className={`relative inline-flex h-10 items-center gap-1.5 rounded-full px-3 meta-sm font-medium transition-colors sm:h-8 ${
                      active
                        ? 'text-[var(--accent-fg)]'
                        : 'text-[var(--fg-secondary)] hover:text-[var(--fg-primary)]'
                    }`}
                  >
                    {active && (
                      <m.span
                        layoutId="proj-view-pill"
                        transition={{ type: 'spring', bounce: 0, duration: 0.25 }}
                        className="absolute inset-0 rounded-full bg-[var(--accent)]"
                      />
                    )}
                    <Icon size={13} className="relative z-10" />
                    <span className="relative z-10 hidden sm:inline">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="py-14 text-center body-copy text-[var(--fg-secondary)]">
            No matching projects.
          </div>
        ) : viewMode === 'index' ? (
          /* MODE A: Minimal Awwwards Single-Line Kinetic Index + Cursor-Follow Spring Preview */
          <div
            onPointerMove={handleListPointerMove}
            onPointerLeave={handleListPointerLeave}
            className="divide-y divide-[var(--border-hairline)] border-b border-[var(--border-hairline)]"
          >
            {filtered.map((project, idx) => {
              const isHovered = hoveredSlug === project.slug;
              const isDimmed = hoveredSlug !== null && !isHovered;
              const prof = getProjectThemeProfile(
                project.slug,
                project.theme.accent,
                project.coverStyle
              );

              return (
                <a
                  key={project.slug}
                  href={`/work/${project.slug}`}
                  onMouseEnter={() => {
                    if (hoveredSlug !== project.slug) {
                      setHoveredSlug(project.slug);
                      soundEngine.playHoverTick(idx % 6);
                    }
                  }}
                  onFocus={() => setHoveredSlug(project.slug)}
                  onBlur={() => setHoveredSlug(null)}
                  onClick={(e) => {
                    e.preventDefault();
                    openProject(project);
                  }}
                  className="group relative flex items-center justify-between gap-4 py-4 transition-opacity duration-200 sm:py-5"
                  style={{ opacity: isDimmed ? 0.28 : 1 }}
                >
                  {/* Left: Index + Miniature Mobile Thumb + Kinetic Title */}
                  <div className="flex min-w-0 flex-1 items-center gap-3.5 sm:gap-5">
                    <span className="hidden w-6 shrink-0 font-mono-tech text-[12px] tabular-nums text-[var(--fg-muted)] sm:inline">
                      {String(idx + 1).padStart(2, '0')}
                    </span>

                    {/* Mobile-only crisp miniature visual preview */}
                    <div className="h-9 w-14 shrink-0 overflow-hidden rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] md:hidden">
                      {project.previewImage ? (
                        <img
                          src={project.previewImage}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <ProjectArtwork
                          style={project.coverStyle}
                          accent={prof.accent}
                          title={project.title}
                          className="h-full w-full"
                        />
                      )}
                    </div>

                    <span
                      className="truncate text-[clamp(1.1rem,2.3vw,1.7rem)] font-semibold tracking-[-0.025em] text-[var(--fg-primary)] transition-transform duration-200 ease-out group-hover:translate-x-2.5 group-hover:text-[var(--accent-bright)]"
                    >
                      {project.title}
                    </span>
                  </div>

                  {/* Right: Single Category Label + Year + Traveling Arrow */}
                  <div className="flex shrink-0 items-center gap-4 sm:gap-7">
                    <span className="hidden font-mono-tech text-[12px] capitalize text-[var(--fg-muted)] sm:inline">
                      {project.category}
                    </span>
                    <span className="font-mono-tech text-[12px] tabular-nums text-[var(--fg-secondary)]">
                      {project.year}
                    </span>
                    <ArrowUpRight
                      size={16}
                      strokeWidth={1.8}
                      className="text-[var(--fg-muted)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent-bright)]"
                    />
                  </div>
                </a>
              );
            })}
          </div>
        ) : (
          /* MODE B: Visual-First Minimal Gallery Grid (Zero paragraph walls) */
          <div
            onPointerLeave={() => setHoveredSlug(null)}
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {filtered.map((project, idx) => {
              const isHovered = hoveredSlug === project.slug;
              const isDimmed = hoveredSlug !== null && !isHovered;
              const prof = getProjectThemeProfile(
                project.slug,
                project.theme.accent,
                project.coverStyle
              );

              return (
                <a
                  key={project.slug}
                  href={`/work/${project.slug}`}
                  onMouseEnter={() => {
                    setHoveredSlug(project.slug);
                    soundEngine.playHoverTick(idx % 6);
                  }}
                  onClick={(e) => {
                    e.preventDefault();
                    openProject(project);
                  }}
                  className="group block space-y-2.5 transition-opacity duration-200"
                  style={{ opacity: isDimmed ? 0.42 : 1 }}
                >
                  <div className="overflow-hidden rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] transition-colors duration-200 group-hover:border-[var(--accent)]">
                    {project.previewImage ? (
                      <img
                        src={project.previewImage}
                        alt={project.title}
                        loading="lazy"
                        decoding="async"
                        className="aspect-[16/10] w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                      />
                    ) : (
                      <ProjectArtwork
                        style={project.coverStyle}
                        accent={prof.accent}
                        title={project.title}
                        className="aspect-[16/10] w-full transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                      />
                    )}
                  </div>

                  <div className="flex items-baseline justify-between gap-2 px-0.5">
                    <span className="truncate text-[16px] font-semibold tracking-[-0.02em] text-[var(--fg-primary)] group-hover:text-[var(--accent-bright)]">
                      {project.title}
                    </span>
                    <span className="shrink-0 font-mono-tech text-[11px] tabular-nums text-[var(--fg-muted)]">
                      {project.year}
                    </span>
                  </div>
                </a>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating Spring Cursor-Follow Visual Preview (Desktop pointer-fine + Index mode only) */}
      <AnimatePresence>
        {canHover && viewMode === 'index' && activeProject && activeProfile && (
          <m.div
            key="cursor-preview-shell"
            initial={{ opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            style={{
              x: previewX,
              y: previewY,
              rotate: previewRot,
              borderColor: `${activeProfile.accent}66`,
            }}
            className="pointer-events-none fixed top-0 left-0 z-40 hidden w-[320px] overflow-hidden rounded-[14px] border bg-[var(--bg-surface)]/95 shadow-2xl backdrop-blur-md md:block"
            aria-hidden="true"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden">
              {activeProject.previewImage ? (
                <img
                  key={activeProject.slug}
                  src={activeProject.previewImage}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <ProjectArtwork
                  key={activeProject.slug}
                  style={activeProject.coverStyle}
                  accent={activeProfile.accent}
                  title={activeProject.title}
                  className="h-full w-full"
                />
              )}
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-white/10 bg-[var(--bg-surface)]/92 px-3 py-2 font-mono-tech text-[11px]">
              <span className="truncate text-[var(--fg-primary)]">{activeProfile.heroLabel}</span>
              <span className="shrink-0" style={{ color: activeProfile.accent }}>
                {activeProject.stack[0]}
              </span>
            </div>
          </m.div>
        )}
      </AnimatePresence>
      </LazyMotion>
    </MotionConfig>
  );
}
