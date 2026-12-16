/**
 * @file robots.ts
 * @description Explicitly welcomes Googlebot and AI Search crawlers (OAI-SearchBot, GPTBot,
 * PerplexityBot, Google-Extended, ClaudeBot) while blocking /admin and /api.
 */

import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/api';

export default function robots(): MetadataRoute.Robots {
  const aiAndSearchAgents = [
    'Googlebot',
    'OAI-SearchBot',
    'GPTBot',
    'PerplexityBot',
    'Google-Extended',
    'ClaudeBot',
    'Bingbot',
  ];

  return {
    rules: [
      ...aiAndSearchAgents.map((agent) => ({
        userAgent: agent,
        allow: ['/'],
        disallow: ['/admin', '/admin/*', '/api', '/api/*'],
      })),
      {
        userAgent: '*',
        allow: ['/'],
        disallow: ['/admin', '/api'],
      },
    ],
    sitemap: [`${SITE_URL}/sitemap.xml`, `${SITE_URL}/sitemap-news.xml`],
  };
}
