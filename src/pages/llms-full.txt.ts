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

  const lines = [
    `# ${PROFILE.name} — Complete Portfolio & Resume Context (${SITE_URL})`,
    '',
    '## Identity & Summary',
    `- Name: ${PROFILE.name} (Alias: Aqua / Aquarise / feb027)`,
    `- Education: B.S. Informatics, Universitas Siliwangi (2023–2027 expected), GPA 3.81/4.00`,
    `- Location: ${PROFILE.location}`,
    `- Availability: ${PROFILE.availability}`,
    `- Contact: ${PROFILE.email} | GitHub: ${PROFILE.links.github} | LinkedIn: ${PROFILE.links.linkedin}`,
    `- ATS Resume PDF: ${SITE_URL}/cv-febnawan.pdf`,
    '',
    '## Verified Experience & Awards',
    '- **Software Developer Intern — BPS Kabupaten Tasikmalaya (Jun–Jul 2026):** Developed the BPS Kabupaten Tasikmalaya Publication Data Search System to streamline regional statistical publication discovery.',
    '- **Computer Vision Research Assistant — Universitas Siliwangi (Mar–Sep 2026):** Designed CPU-only real-time people counting architecture using YOLO26, OpenVINO NNCF INT8 (59.98 FPS without GPU), ByteTrack/BoT-SORT/OC-SORT, and ROI polygon state memory.',
    '- **2nd Place National Software Development — ICONFEST 2026 (Oct 2026, Cert. No. 3155/UN.58.13/KM.04.01/2026):** Built CogniPulse (Team When Yah), a 90-second browser neuro-telemetry cognitive fatigue platform.',
    '',
    '## Certifications',
    '- Software Development Internship Certificate — BPS Kabupaten Tasikmalaya (Jul 2026)',
    '- Data Science with Microsoft Fabric — Dicoding (Feb 2026)',
    '- Google Cloud Engineering Certificate (Nov 2025)',
    '- MikroTik Certified Network Associate / MTCNA (May 2025)',
    '- Red Hat Academy UNSIL Batch 2 (Feb 2025)',
    '',
    '## All Shipped Projects',
    ...sortedProjects.flatMap((p) => [
      `### ${p.data.title} (${p.data.year})`,
      `- URL: ${SITE_URL}/work/${p.id}/`,
      `- Category: ${p.data.category} | Role: ${p.data.role} | Featured: ${p.data.featured}`,
      `- Stack: ${p.data.stack.join(', ')}`,
      `- Summary: ${p.data.tagline}`,
      ...(p.data.links?.repo ? [`- Repository: ${p.data.links.repo}`] : []),
      ...(p.data.links?.live ? [`- Live Demo: ${p.data.links.live}`] : []),
      ...p.data.highlights.map((h) => `  - ${h}`),
      '',
    ]),
    '## Engineering Notes',
    ...notes.flatMap((n) => [
      `### ${n.data.title}`,
      `- URL: ${SITE_URL}/notes/${n.id}/`,
      `- Topic: ${n.data.topic}`,
      `- Summary: ${n.data.summary}`,
      '',
    ]),
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
