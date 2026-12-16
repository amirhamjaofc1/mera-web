/**
 * @file sitemap.ts
 * @description Dynamic XML sitemap covering Home, Collections, Products, Local GEO pages, and Journal.
 */

import type { MetadataRoute } from 'next';
import { fetchJournalPosts, fetchProducts, SITE_URL } from '@/lib/api';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, posts] = await Promise.all([fetchProducts(), fetchJournalPosts()]);

  const staticRoutes = [
    '/',
    '/collections/long-lasting-oud-perfumes',
    '/collections/wedding-gift-perfumes',
    '/collections/pocket-decants',
    '/scent-finder',
    '/journal',
    '/track',
    '/perfume-delivery-dhaka',
    '/perfume-delivery-chattogram',
  ].map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: route === '/' ? 1 : 0.85,
  }));

  const productRoutes = products.map((p) => ({
    url: `${SITE_URL}/products/${p.slug}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: 0.9,
  }));

  const journalRoutes = posts.map((post) => ({
    url: `${SITE_URL}/journal/${post.slug}`,
    lastModified: new Date(post.publishedAt),
    changeFrequency: 'weekly' as const,
    priority: 0.75,
  }));

  return [...staticRoutes, ...productRoutes, ...journalRoutes];
}
