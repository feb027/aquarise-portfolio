import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { buildProjectMarkdown, estimateMarkdownTokens } from '@/lib/markdown-twin';

export const prerender = true;

export const getStaticPaths: GetStaticPaths = async () => {
  const entries = (await getCollection('projects')).sort((a, b) => a.data.order - b.data.order);
  return entries.map((entry) => ({
    params: { slug: entry.id },
    props: { entry },
  }));
};

export const GET: APIRoute = async ({ props }) => {
  const { entry } = props as {
    entry: Awaited<ReturnType<typeof getCollection<'projects'>>>[number];
  };

  const markdown = buildProjectMarkdown({
    slug: entry.id,
    title: entry.data.title,
    tagline: entry.data.tagline,
    year: entry.data.year,
    category: entry.data.category,
    role: entry.data.role,
    status: entry.data.status,
    featured: entry.data.featured,
    stack: entry.data.stack,
    highlights: entry.data.highlights,
    links: entry.data.links,
    body: entry.body,
  });

  return new Response(markdown, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'X-Markdown-Tokens': String(estimateMarkdownTokens(markdown)),
    },
  });
};
