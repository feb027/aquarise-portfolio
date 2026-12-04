import { PROFILE } from '@/data/profile';
import { SITE_URL } from '@/lib/seo-schema';

export interface WebMcpProjectEntry {
  slug: string;
  title: string;
  tagline: string;
  year: number;
  category: string;
  role: string;
  featured: boolean;
  stack: string[];
  highlights: string[];
  repo?: string;
  live?: string;
}

export interface WebMcpNoteEntry {
  slug: string;
  title: string;
  topic: string;
  summary: string;
}

export interface WebMcpToolDefinition {
  name: string;
  description: string;
  readOnlyHint?: boolean;
  inputSchema: {
    type: 'object';
    properties: Record<string, unknown>;
    required?: string[];
  };
  execute: (input: Record<string, unknown>) => Promise<Record<string, unknown>> | Record<string, unknown>;
}

interface NavigatorModelContext {
  registerTool?: (tool: WebMcpToolDefinition) => void;
  unregisterTool?: (name: string) => void;
  provideContext?: (ctx: { tools: WebMcpToolDefinition[] }) => void;
}

declare global {
  interface Navigator {
    modelContext?: NavigatorModelContext;
  }
}

export const FILTER_PROJECTS_EVENT = 'aquarise:filter-projects';

const VALID_CATEGORIES = new Set(['all', 'web', 'systems', 'ai', 'hardware', 'gaming']);

const RESUME_DATA = {
  name: PROFILE.name,
  handle: PROFILE.handle,
  location: PROFILE.location,
  education: {
    institution: 'Universitas Siliwangi (UNSIL)',
    degree: 'B.S. Informatics (Semester 7, expected graduation Mar–Apr 2027)',
    gpa: '3.81 / 4.00',
  },
  experience: [
    {
      period: 'Jun – Jul 2026',
      role: 'Software Developer Intern (Kerja Praktik)',
      org: 'Badan Pusat Statistik (BPS) Kabupaten Tasikmalaya',
      tags: ['fullstack', 'ai'],
      summary: 'Built the BPS Kabupaten Tasikmalaya Publication Data Search System with metadata indexing and responsive search.',
    },
    {
      period: 'Mar – Sep 2026',
      role: 'Computer Vision Research Assistant',
      org: 'Universitas Siliwangi · Informatics',
      tags: ['ai', 'systems'],
      summary: 'Architected CPU-only real-time people counting combining YOLO26, OpenVINO NNCF INT8 (59.98 FPS without GPU), and multi-object trackers.',
    },
  ],
  awards: [
    {
      title: '2nd Place National Software Development — ICONFEST 2026',
      date: 'Oct 2026',
      project: 'CogniPulse (Team When Yah)',
      certificate: 'No. 3155/UN.58.13/KM.04.01/2026',
    },
  ],
  certifications: [
    'Software Development Internship Certificate — BPS Kabupaten Tasikmalaya (Jul 2026)',
    'Data Science with Microsoft Fabric — Dicoding (Feb 2026)',
    'Google Cloud Engineering Certificate (Nov 2025)',
    'MikroTik Certified Network Associate / MTCNA (May 2025)',
    'Red Hat Academy UNSIL Batch 2 (Feb 2025)',
  ],
  cvPdfUrl: `${SITE_URL}/cv-febnawan.pdf`,
  resumePageUrl: `${SITE_URL}/resume/`,
};

export function createPortfolioTools(
  projects: WebMcpProjectEntry[],
  notes: WebMcpNoteEntry[],
  hooks?: {
    applyProjectsFilter?: (category: string, query: string) => boolean;
  }
): WebMcpToolDefinition[] {
  return [
    {
      name: 'get_site_overview',
      description:
        'Return a structured summary of Febnawan Fatur Rochman (aquarise), his portfolio counts, contact endpoints, ATS PDF CV URL, and Markdown discovery URLs.',
      readOnlyHint: true,
      inputSchema: {
        type: 'object',
        properties: {},
      },
      execute: () => ({
        name: PROFILE.name,
        handle: PROFILE.handle,
        role: PROFILE.role,
        location: PROFILE.location,
        availability: PROFILE.availability,
        email: PROFILE.email,
        counts: {
          projects: projects.length,
          featuredProjects: projects.filter((p) => p.featured).length,
          notes: notes.length,
        },
        urls: {
          home: `${SITE_URL}/`,
          resume: `${SITE_URL}/resume/`,
          cvPdf: `${SITE_URL}/cv-febnawan.pdf`,
          projects: `${SITE_URL}/projects/`,
          llmsTxt: `${SITE_URL}/llms.txt`,
          llmsFullTxt: `${SITE_URL}/llms-full.txt`,
          github: PROFILE.links.github,
          linkedin: PROFILE.links.linkedin,
        },
        notes: notes.map((n) => ({
          slug: n.slug,
          title: n.title,
          topic: n.topic,
          htmlUrl: `${SITE_URL}/notes/${n.slug}/`,
          markdownUrl: `${SITE_URL}/notes/${n.slug}.md`,
        })),
      }),
    },
    {
      name: 'search_projects',
      description:
        'Search and filter Febnawan’s shipped engineering projects by text query, category (web, systems, ai, hardware, gaming), or featured flag.',
      readOnlyHint: true,
      inputSchema: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Keyword matching title, tagline, stack, or highlights.' },
          category: {
            type: 'string',
            enum: ['all', 'web', 'systems', 'ai', 'hardware', 'gaming'],
            description: 'Optional project domain filter.',
          },
          featuredOnly: { type: 'boolean', description: 'Return only flagship featured projects.' },
        },
      },
      execute: (input) => {
        const q = typeof input.query === 'string' ? input.query.trim().toLowerCase() : '';
        const cat =
          typeof input.category === 'string' && VALID_CATEGORIES.has(input.category.toLowerCase())
            ? input.category.toLowerCase()
            : 'all';
        const featuredOnly = input.featuredOnly === true;

        const matches = projects.filter((p) => {
          if (featuredOnly && !p.featured) return false;
          if (cat !== 'all' && p.category !== cat) return false;
          if (!q) return true;
          return (
            p.title.toLowerCase().includes(q) ||
            p.tagline.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            p.stack.some((s) => s.toLowerCase().includes(q)) ||
            p.highlights.some((h) => h.toLowerCase().includes(q))
          );
        });

        return {
          total: matches.length,
          projects: matches.map((p) => ({
            slug: p.slug,
            title: p.title,
            year: p.year,
            category: p.category,
            featured: p.featured,
            tagline: p.tagline,
            stack: p.stack,
            htmlUrl: `${SITE_URL}/work/${p.slug}/`,
            markdownUrl: `${SITE_URL}/work/${p.slug}.md`,
            repo: p.repo ?? null,
            live: p.live ?? null,
          })),
        };
      },
    },
    {
      name: 'get_project_detail',
      description:
        'Return full structured metadata, highlights, stack, and links for a single project by slug (e.g. mic-hp, cognipulse, yolo26-edge-vision, capstone-multitech).',
      readOnlyHint: true,
      inputSchema: {
        type: 'object',
        properties: {
          slug: { type: 'string', description: 'Project slug identifier.' },
        },
        required: ['slug'],
      },
      execute: (input) => {
        const slug = typeof input.slug === 'string' ? input.slug.trim().toLowerCase() : '';
        const found = projects.find((p) => p.slug.toLowerCase() === slug);
        if (!found) {
          return {
            found: false,
            error: `Project '${slug}' not found.`,
            availableSlugs: projects.map((p) => p.slug),
          };
        }
        return {
          found: true,
          ...found,
          htmlUrl: `${SITE_URL}/work/${found.slug}/`,
          markdownUrl: `${SITE_URL}/work/${found.slug}.md`,
        };
      },
    },
    {
      name: 'get_resume_summary',
      description:
        'Return Febnawan’s verified education (GPA 3.81), BPS internship, UNSIL research, ICONFEST 2026 2nd Place award, certifications, and ATS PDF URL.',
      readOnlyHint: true,
      inputSchema: {
        type: 'object',
        properties: {
          lens: {
            type: 'string',
            enum: ['all', 'fullstack', 'systems', 'ai'],
            description: 'Optional role focus filter.',
          },
        },
      },
      execute: (input) => {
        const lens =
          typeof input.lens === 'string' && ['all', 'fullstack', 'systems', 'ai'].includes(input.lens)
            ? input.lens
            : 'all';
        const experience =
          lens === 'all'
            ? RESUME_DATA.experience
            : RESUME_DATA.experience.filter((e) => e.tags.includes(lens));
        return {
          ...RESUME_DATA,
          lens,
          experience,
        };
      },
    },
    {
      name: 'filter_projects_on_page',
      description:
        'Apply a live category and/or search query filter on the /projects/ page so the human visitor sees the filtered project list immediately.',
      readOnlyHint: true,
      inputSchema: {
        type: 'object',
        properties: {
          category: {
            type: 'string',
            enum: ['all', 'web', 'systems', 'ai', 'hardware', 'gaming'],
          },
          query: { type: 'string' },
        },
      },
      execute: (input) => {
        const cat =
          typeof input.category === 'string' && VALID_CATEGORIES.has(input.category.toLowerCase())
            ? input.category.toLowerCase()
            : 'all';
        const query = typeof input.query === 'string' ? input.query.trim() : '';

        const applied = hooks?.applyProjectsFilter?.(cat, query) ?? false;
        return {
          appliedOnCurrentPage: applied,
          category: cat,
          query,
          projectsPageUrl: `${SITE_URL}/projects/`,
        };
      },
    },
  ];
}

export function registerPortfolioWebMcp(
  projects: WebMcpProjectEntry[],
  notes: WebMcpNoteEntry[]
): () => void {
  if (typeof navigator === 'undefined' || !navigator.modelContext) {
    return () => {};
  }

  const mc = navigator.modelContext;
  const tools = createPortfolioTools(projects, notes, {
    applyProjectsFilter: (category, query) => {
      if (typeof window === 'undefined') return false;
      const path = window.location.pathname.replace(/\/+$/, '') || '/';
      if (path !== '/projects') return false;
      window.dispatchEvent(
        new CustomEvent(FILTER_PROJECTS_EVENT, { detail: { category, query } })
      );
      return true;
    },
  });

  try {
    if (typeof mc.provideContext === 'function') {
      mc.provideContext({ tools });
    } else if (typeof mc.registerTool === 'function') {
      for (const tool of tools) {
        mc.registerTool(tool);
      }
    }
  } catch {
    // Graceful no-op across experimental WebMCP spec revisions
  }

  return () => {
    if (typeof mc.unregisterTool === 'function') {
      for (const tool of tools) {
        try {
          mc.unregisterTool(tool.name);
        } catch {
          // ignore
        }
      }
    }
  };
}
