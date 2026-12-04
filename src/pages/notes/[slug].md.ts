import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { buildNoteMarkdown, estimateMarkdownTokens } from '@/lib/markdown-twin';

export const prerender = true;

export const getStaticPaths: GetStaticPaths = async () => {
  const entries = (await getCollection('notes')).sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime()
  );
  return entries.map((entry) => ({
    params: { slug: entry.id },
    props: { entry },
  }));
};

export const GET: APIRoute = async ({ props }) => {
  const { entry } = props as {
    entry: Awaited<ReturnType<typeof getCollection<'notes'>>>[number];
  };

  const markdown = buildNoteMarkdown({
    slug: entry.id,
    title: entry.data.title,
    summary: entry.data.summary,
    date: entry.data.date,
    topic: entry.data.topic,
    body: entry.body,
  });

  return new Response(markdown, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'X-Markdown-Tokens': String(estimateMarkdownTokens(markdown)),
    },
  });
};
