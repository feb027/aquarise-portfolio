import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE_URL } from '@/lib/seo-schema';

export const prerender = true;

export const GET: APIRoute = async () => {
  const [projects, notes] = await Promise.all([
    getCollection('projects'),
    getCollection('notes'),
  ]);

  const today = new Date().toISOString().split('T')[0];

  const staticRoutes = [
    { path: '/', priority: '1.0', changefreq: 'weekly', lastmod: today },
    { path: '/projects/', priority: '0.9', changefreq: 'weekly', lastmod: today },
    { path: '/resume/', priority: '0.9', changefreq: 'monthly', lastmod: today },
    { path: '/about/', priority: '0.8', changefreq: 'monthly', lastmod: today },
    { path: '/now/', priority: '0.7', changefreq: 'weekly', lastmod: today },
    { path: '/lab/', priority: '0.7', changefreq: 'monthly', lastmod: today },
    { path: '/contact/', priority: '0.7', changefreq: 'monthly', lastmod: today },
  ];

  const projectRoutes = projects
    .sort((a, b) => a.data.order - b.data.order)
    .map((p) => ({
      path: `/work/${p.id}/`,
      priority: p.data.featured ? '0.85' : '0.7',
      changefreq: 'monthly',
      lastmod: `${p.data.year}-12-01`,
    }));

  const noteRoutes = notes.map((n) => ({
    path: `/notes/${n.id}/`,
    priority: '0.65',
    changefreq: 'monthly',
    lastmod: n.data.date.toISOString().split('T')[0],
  }));

  const all = [...staticRoutes, ...projectRoutes, ...noteRoutes];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${all
  .map(
    (entry) => `  <url>
    <loc>${SITE_URL}${entry.path}</loc>
    <lastmod>${entry.lastmod}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
