import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { PROFILE } from '@/data/profile';
import { SITE_URL } from '@/lib/seo-schema';

export const prerender = true;

function escapeXml(str: string): string {
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export const GET: APIRoute = async () => {
  const notes = (await getCollection('notes')).sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime()
  );

  const items = notes
    .map((n) => {
      const link = `${SITE_URL}/notes/${n.id}/`;
      return `    <item>
      <title>${escapeXml(n.data.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${n.data.date.toUTCString()}</pubDate>
      <category>${escapeXml(n.data.topic)}</category>
      <description>${escapeXml(n.data.summary)}</description>
    </item>`;
    })
    .join('\n');

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(`${PROFILE.handle} — Engineering Notes`)}</title>
    <link>${SITE_URL}/now/</link>
    <description>${escapeXml(PROFILE.bio)}</description>
    <language>en-us</language>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;

  return new Response(rss, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
};
