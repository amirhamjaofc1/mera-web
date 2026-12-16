/**
 * @file JsonLdGraph.tsx
 * @description Injects interconnected `@graph` JSON-LD Knowledge Graph structured data
 * (Organization, WebSite, Product, BreadcrumbList, FAQPage, Article) for Google & AI Search Engines.
 */

import React from 'react';

interface JsonLdGraphProps {
  nodes: Array<Record<string, unknown>>;
}

export function JsonLdGraph({ nodes }: JsonLdGraphProps) {
  const payload = {
    '@context': 'https://schema.org',
    '@graph': nodes,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(payload) }}
    />
  );
}
