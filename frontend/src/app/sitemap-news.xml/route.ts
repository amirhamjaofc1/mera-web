/**
 * @file sitemap-news.xml/route.ts
 * @description Dynamic Google News-compatible XML sitemap for The Scent Journal.
 */

import { fetchJournalPosts, SITE_URL } from '@/lib/api';

export const revalidate = 300;

export async function GET() {
  const posts = await fetchJournalPosts();

  const urls = posts
    .map(
      (post) => `
  <url>
    <loc>${SITE_URL}/journal/${post.slug}</loc>
    <news:news>
      <news:publication>
        <news:name>HOUSE OF MERA Scent Journal</news:name>
        <news:language>en</news:language>
      </news:publication>
      <news:publication_date>${new Date(post.publishedAt).toISOString()}</news:publication_date>
      <news:title>${post.title.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</news:title>
    </news:news>
  </url>`
    )
    .join('');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">${urls}
</urlset>`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
