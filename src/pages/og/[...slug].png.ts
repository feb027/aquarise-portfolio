import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { getProjectThemeProfile } from '@/features/projects/project-themes';
import { renderOgPng, type OgCardPayload } from '@/lib/og-renderer';
import { formatDateShort } from '@/lib/utils';

export const prerender = true;

interface OgRouteProps {
  payload: OgCardPayload;
}

export const getStaticPaths: GetStaticPaths = async () => {
  const [projects, notes] = await Promise.all([
    getCollection('projects'),
    getCollection('notes'),
  ]);

  const staticPages: Array<{ slug: string; payload: OgCardPayload }> = [
    {
      slug: 'resume',
      payload: {
        eyebrow: 'INTERACTIVE RESUME · DEC 2026',
        title: 'Febnawan Fatur Rochman',
        description:
          'Informatics Undergraduate (UNSIL · GPA 3.81/4.00) building fast full-stack web apps, low-latency Rust & ESP32 systems, and CPU-only Edge AI.',
        accent: '#049AF4',
        tags: ['TypeScript / Astro', 'Rust / WASAPI', 'YOLO26 INT8', 'ATS LaTeX PDF'],
        footerRight: 'CV · febnawanfr.my.id/resume',
      },
    },
    {
      slug: 'projects',
      payload: {
        eyebrow: `ENGINEERING INDEX · ${projects.length} WORKS`,
        title: 'Selected Projects & Case Studies',
        description:
          'Shipped web platforms, ultra-low latency Rust audio tools, CPU-only Edge AI pipelines, and ESP32 automotive hardware.',
        accent: '#0484D1',
        tags: ['Web', 'Systems', 'AI Vision', 'Hardware'],
        footerRight: 'Febnawan Fatur Rochman',
      },
    },
    {
      slug: 'about',
      payload: {
        eyebrow: 'PROFILE & TRAJECTORY',
        title: 'About Febnawan (Aqua)',
        description:
          'Final-year Informatics student at Universitas Siliwangi, BPS Kabupaten Tasikmalaya intern, and systems-minded frontend engineer.',
        accent: '#23A9FA',
        tags: ['UNSIL · GPA 3.81', 'BPS Intern', 'Full-Stack & Edge AI'],
        footerRight: 'Tasikmalaya, ID',
      },
    },
    {
      slug: 'lab',
      payload: {
        eyebrow: '60 FPS CANVAS & WEB AUDIO',
        title: 'Interactive Physics & Audio Lab',
        description:
          'Harmonic plucked strings, gravity orbs, magnetic field, ripple grid, and FPS / osu! aim sandbox synthesized with 0 KB audio assets.',
        accent: '#049AF4',
        tags: ['Canvas 2D', 'Web Audio API', '0 KB MP3s', '60 FPS'],
        footerRight: 'febnawanfr.my.id/lab',
      },
    },
    {
      slug: 'now',
      payload: {
        eyebrow: 'NOW & ENGINEERING NOTES',
        title: 'Current Focus & Write-Ups',
        description:
          'Active thesis work on YOLO26 INT8 CPU-only people counting alongside short engineering notes on Web Audio and UI craft.',
        accent: '#38BDF8',
        tags: ['Thesis · YOLO26', 'Notes', 'RSS / Markdown'],
        footerRight: 'December 2026',
      },
    },
    {
      slug: 'contact',
      payload: {
        eyebrow: 'DIRECT SIGNAL',
        title: 'Get in Touch',
        description:
          'Open for frontend engineering, creative web, and software roles. Direct email, timezone overlap, and verified profiles.',
        accent: '#0EA5E9',
        tags: ['WIB (UTC+7)', 'GitHub', 'LinkedIn', 'Direct Email'],
        footerRight: 'febnawanfr.my.id/contact',
      },
    },
  ];

  const projectRoutes = projects.map((entry) => {
    const profile = getProjectThemeProfile(
      entry.id,
      entry.data.theme.accent,
      entry.data.coverStyle
    );
    return {
      params: { slug: `work/${entry.id}` },
      props: {
        payload: {
          eyebrow: profile.badge,
          title: entry.data.title,
          description: entry.data.tagline,
          accent: profile.accent,
          tags: entry.data.stack.slice(0, 4),
          footerRight: `${entry.data.year} · ${entry.data.category.toUpperCase()} · Febnawan`,
        },
      } satisfies OgRouteProps,
    };
  });

  const noteRoutes = notes.map((entry) => ({
    params: { slug: `notes/${entry.id}` },
    props: {
      payload: {
        eyebrow: `ENGINEERING NOTE · ${entry.data.topic}`,
        title: entry.data.title,
        description: entry.data.summary,
        accent: '#38BDF8',
        tags: [entry.data.topic, formatDateShort(entry.data.date), 'Markdown Twin'],
        footerRight: 'Febnawan Fatur Rochman',
      },
    } satisfies OgRouteProps,
  }));

  return [
    ...staticPages.map((p) => ({
      params: { slug: p.slug },
      props: { payload: p.payload } satisfies OgRouteProps,
    })),
    ...projectRoutes,
    ...noteRoutes,
  ];
};

export const GET: APIRoute = async ({ props }) => {
  const { payload } = props as OgRouteProps;
  const png = await renderOgPng(payload);
  return new Response(new Uint8Array(png), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
};
