import { describe, expect, it, vi } from 'vitest';
import { createPortfolioTools, type WebMcpNoteEntry, type WebMcpProjectEntry } from './webmcp';
import {
  buildNoteMarkdown,
  buildProjectMarkdown,
  estimateMarkdownTokens,
} from '@/lib/markdown-twin';

const SAMPLE_PROJECTS: WebMcpProjectEntry[] = [
  {
    slug: 'mic-hp',
    title: 'Mic-HP',
    tagline: 'Ultra-low latency Android-to-Windows virtual mic over USB ADB & UDP.',
    year: 2026,
    category: 'systems',
    role: 'Creator & Systems Engineer',
    featured: true,
    stack: ['Rust', 'WASAPI', 'RNNoise', 'Kotlin'],
    highlights: ['2-10ms round-trip latency', '5-stage Rust DSP pipeline'],
    repo: 'https://github.com/feb027/mic-hp',
  },
  {
    slug: 'cognipulse',
    title: 'CogniPulse',
    tagline: '90-second 4-modality browser neuro-telemetry fatigue screening.',
    year: 2026,
    category: 'web',
    role: 'Lead Engineer',
    featured: true,
    stack: ['Next.js 15', 'TypeScript', 'Tailwind v4'],
    highlights: ['2nd Place National ICONFEST 2026'],
    live: 'https://iconfest.febnawanfr.my.id',
  },
];

const SAMPLE_NOTES: WebMcpNoteEntry[] = [
  {
    slug: 'zero-mp3-web-audio',
    title: 'Zero-MP3 Procedural Web Audio',
    topic: 'Web Audio',
    summary: 'Synthesizing UI foley and strings with Web Audio oscillators.',
  },
];

describe('WebMCP read-only portfolio tools', () => {
  it('returns site overview with counts and discovery URLs', async () => {
    const tools = createPortfolioTools(SAMPLE_PROJECTS, SAMPLE_NOTES);
    const overview = tools.find((t) => t.name === 'get_site_overview');
    expect(overview).toBeDefined();

    const result = await overview!.execute({});
    expect(result.counts).toEqual({ projects: 2, featuredProjects: 2, notes: 1 });
    expect((result.urls as Record<string, string>).cvPdf).toBe('https://febnawanfr.my.id/cv-febnawan.pdf');
  });

  it('filters projects by query and category accurately', async () => {
    const tools = createPortfolioTools(SAMPLE_PROJECTS, SAMPLE_NOTES);
    const search = tools.find((t) => t.name === 'search_projects')!;

    const rustMatches = await search.execute({ query: 'WASAPI', category: 'systems' });
    expect(rustMatches.total).toBe(1);
    expect((rustMatches.projects as Array<{ slug: string }>)[0].slug).toBe('mic-hp');
  });

  it('returns structured error for unknown project slug', async () => {
    const tools = createPortfolioTools(SAMPLE_PROJECTS, SAMPLE_NOTES);
    const detail = tools.find((t) => t.name === 'get_project_detail')!;

    const missing = await detail.execute({ slug: 'does-not-exist' });
    expect(missing.found).toBe(false);
    expect(missing.availableSlugs).toEqual(['mic-hp', 'cognipulse']);
  });

  it('invokes live page filter hook when filter_projects_on_page is called', async () => {
    const hook = vi.fn().mockReturnValue(true);
    const tools = createPortfolioTools(SAMPLE_PROJECTS, SAMPLE_NOTES, {
      applyProjectsFilter: hook,
    });
    const filterTool = tools.find((t) => t.name === 'filter_projects_on_page')!;

    const res = await filterTool.execute({ category: 'systems', query: 'rust' });
    expect(hook).toHaveBeenCalledWith('systems', 'rust');
    expect(res.appliedOnCurrentPage).toBe(true);
  });
});

describe('Markdown twin builders', () => {
  it('builds valid project markdown twin with YAML frontmatter and token estimate', () => {
    const md = buildProjectMarkdown({
      slug: 'mic-hp',
      title: 'Mic-HP',
      tagline: 'Low latency virtual studio mic.',
      year: 2026,
      category: 'systems',
      role: 'Creator',
      status: 'shipped',
      featured: true,
      stack: ['Rust', 'WASAPI'],
      highlights: ['Zero-copy ring buffer'],
      links: { repo: 'https://github.com/feb027/mic-hp' },
      body: 'import Foo from "./Foo";\n\nBuilt with Rust.',
    });

    expect(md.startsWith('---\n')).toBe(true);
    expect(md).toContain('canonical_url: "https://febnawanfr.my.id/work/mic-hp/"');
    expect(md).toContain('markdown_url: "https://febnawanfr.my.id/work/mic-hp.md"');
    expect(md).not.toContain('import Foo');
    expect(estimateMarkdownTokens(md)).toBeGreaterThan(20);
  });

  it('builds valid note markdown twin with reading time', () => {
    const md = buildNoteMarkdown({
      slug: 'zero-mp3-web-audio',
      title: 'Zero-MP3 Audio',
      summary: 'Procedural audio synthesis.',
      date: new Date('2026-12-01T00:00:00Z'),
      topic: 'Web Audio',
      body: 'Pure oscillator synthesis without MP3 files.',
    });

    expect(md).toContain('date: "2026-12-01"');
    expect(md).toContain('markdown_url: "https://febnawanfr.my.id/notes/zero-mp3-web-audio.md"');
  });
});
