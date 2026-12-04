import { SITE_URL } from '@/lib/seo-schema';

export interface ProjectMarkdownInput {
  slug: string;
  title: string;
  tagline: string;
  year: number;
  category: string;
  role: string;
  status: string;
  featured: boolean;
  stack: string[];
  highlights: string[];
  links?: {
    live?: string;
    repo?: string;
  };
  body?: string;
}

export interface NoteMarkdownInput {
  slug: string;
  title: string;
  summary: string;
  date: Date;
  topic: string;
  body?: string;
}

function yamlString(value: string): string {
  return JSON.stringify(value);
}

function cleanMdxBody(raw?: string): string {
  if (!raw) return '';
  return raw
    .replace(/^import\s.+$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function estimateMarkdownTokens(markdown: string): number {
  return Math.max(1, Math.ceil(markdown.length / 4));
}

export function buildProjectMarkdown(input: ProjectMarkdownInput): string {
  const canonicalUrl = `${SITE_URL}/work/${input.slug}/`;
  const mdUrl = `${SITE_URL}/work/${input.slug}.md`;
  const cleanBody = cleanMdxBody(input.body);

  const lines: string[] = [
    '---',
    `title: ${yamlString(input.title)}`,
    `tagline: ${yamlString(input.tagline)}`,
    `year: ${input.year}`,
    `category: ${yamlString(input.category)}`,
    `role: ${yamlString(input.role)}`,
    `status: ${yamlString(input.status)}`,
    `featured: ${input.featured}`,
    `stack: [${input.stack.map(yamlString).join(', ')}]`,
    `author: "Febnawan Fatur Rochman (aquarise)"`,
    `canonical_url: ${yamlString(canonicalUrl)}`,
    `markdown_url: ${yamlString(mdUrl)}`,
    ...(input.links?.repo ? [`repository: ${yamlString(input.links.repo)}`] : []),
    ...(input.links?.live ? [`live_demo: ${yamlString(input.links.live)}`] : []),
    '---',
    '',
    `# ${input.title}`,
    '',
    `> ${input.tagline}`,
    '',
    `- **Year:** ${input.year}`,
    `- **Category:** ${input.category}`,
    `- **Role:** ${input.role}`,
    `- **Status:** ${input.status}`,
    `- **Stack:** ${input.stack.join(', ')}`,
    `- **Canonical HTML:** ${canonicalUrl}`,
    ...(input.links?.repo ? [`- **GitHub Repository:** ${input.links.repo}`] : []),
    ...(input.links?.live ? [`- **Live Demo:** ${input.links.live}`] : []),
    '',
    '## Key Highlights',
    ...input.highlights.map((h) => `- ${h}`),
  ];

  if (cleanBody) {
    lines.push('', '## Engineering Notes', '', cleanBody);
  }

  lines.push('');
  return lines.join('\n');
}

export function buildNoteMarkdown(input: NoteMarkdownInput): string {
  const canonicalUrl = `${SITE_URL}/notes/${input.slug}/`;
  const mdUrl = `${SITE_URL}/notes/${input.slug}.md`;
  const cleanBody = cleanMdxBody(input.body);
  const wordCount = cleanBody ? cleanBody.split(/\s+/).filter(Boolean).length : 0;
  const readingMinutes = Math.max(1, Math.round(wordCount / 210));
  const isoDate = input.date.toISOString().slice(0, 10);

  const lines: string[] = [
    '---',
    `title: ${yamlString(input.title)}`,
    `summary: ${yamlString(input.summary)}`,
    `topic: ${yamlString(input.topic)}`,
    `date: ${yamlString(isoDate)}`,
    `reading_minutes: ${readingMinutes}`,
    `author: "Febnawan Fatur Rochman (aquarise)"`,
    `canonical_url: ${yamlString(canonicalUrl)}`,
    `markdown_url: ${yamlString(mdUrl)}`,
    '---',
    '',
    `# ${input.title}`,
    '',
    `> ${input.summary}`,
    '',
    `- **Topic:** ${input.topic}`,
    `- **Published:** ${isoDate}`,
    `- **Reading time:** ${readingMinutes} min`,
    `- **Canonical HTML:** ${canonicalUrl}`,
    '',
  ];

  if (cleanBody) {
    lines.push(cleanBody, '');
  }

  return lines.join('\n');
}
