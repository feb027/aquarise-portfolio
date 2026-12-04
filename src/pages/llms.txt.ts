import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { PROFILE } from '@/data/profile';
import { SITE_URL } from '@/lib/seo-schema';

export const prerender = true;

export const GET: APIRoute = async () => {
  const [projects, notes] = await Promise.all([
    getCollection('projects'),
    getCollection('notes'),
  ]);

  const sortedProjects = projects.sort((a, b) => a.data.order - b.data.order);
  const selected = sortedProjects.filter((p) => p.data.featured);
  const archive = sortedProjects.filter((p) => !p.data.featured);

  const lines = [
    `# ${PROFILE.name} (${PROFILE.handle})`,
    '',
    `> Final-year Informatics undergraduate at Universitas Siliwangi (GPA 3.81/4.00), Software Developer Intern at BPS Kabupaten Tasikmalaya, Computer Vision Research Assistant (Mar–Sep 2026), and 2nd Place National Software Development winner at ICONFEST 2026. Specializes in low-latency Rust audio systems, 60fps web interfaces, CPU-only Edge AI (YOLO26 INT8 OpenVINO), and ESP32 automotive electronics.`,
    '',
    `- Website: ${SITE_URL}`,
    `- Resume (Web): ${SITE_URL}/resume/`,
    `- Resume (ATS PDF): ${SITE_URL}/cv-febnawan.pdf`,
    `- Full Context Corpus: ${SITE_URL}/llms-full.txt`,
    `- Markdown Twins: Append \`.md\` to any \`/work/<slug>\` or \`/notes/<slug>\` URL, or request any page with \`Accept: text/markdown\``,
    `- GitHub: ${PROFILE.links.github}`,
    `- LinkedIn: ${PROFILE.links.linkedin}`,
    `- Location: ${PROFILE.location}`,
    '',
    '## Core Pages',
    `- [Home Card Deck](${SITE_URL}/): Interactive 5-portal card deck navigation`,
    `- [Interactive Resume](${SITE_URL}/resume/): Role-filtered dossier with BPS internship, UNSIL research, ICONFEST 2026 2nd Place award, certifications, and ATS PDF download`,
    `- [Selected & All Projects](${SITE_URL}/projects/): ${sortedProjects.length} shipped engineering projects across Web, Systems, AI, Hardware, and Gaming`,
    `- [About](${SITE_URL}/about/): Trajectory timeline and stack-to-project index`,
    `- [Interactive Lab](${SITE_URL}/lab/): 60fps Canvas & Web Audio physics sandbox`,
    `- [Now & Notes](${SITE_URL}/now/): Current thesis & engineering focus plus short essays`,
    `- [Contact](${SITE_URL}/contact/): Direct email, timezone overlap scrubber, and profiles`,
    '',
    '## Flagship Selected Projects',
    ...selected.map(
      (p) =>
        `- [${p.data.title}](${SITE_URL}/work/${p.id}.md) ([HTML](${SITE_URL}/work/${p.id}/) · ${p.data.year}, ${p.data.category}): ${p.data.tagline} [Stack: ${p.data.stack.join(', ')}]`
    ),
    '',
    '## Engineering Notes',
    ...notes.map(
      (n) => `- [${n.data.title}](${SITE_URL}/notes/${n.id}.md) ([HTML](${SITE_URL}/notes/${n.id}/)): ${n.data.summary}`
    ),
    '',
    '## Optional Archive Projects',
    ...archive.map(
      (p) =>
        `- [${p.data.title}](${SITE_URL}/work/${p.id}.md) ([HTML](${SITE_URL}/work/${p.id}/) · ${p.data.year}): ${p.data.tagline}`
    ),
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
