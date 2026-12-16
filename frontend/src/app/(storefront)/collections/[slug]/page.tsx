/**
 * @file collections/[slug]/page.tsx
 * @description Programmatic SEO & curated collection pages (e.g., long-lasting-oud-perfumes,
 * wedding-gift-perfumes, pocket-decants) with BreadcrumbList JSON-LD and GEO overview.
 */

import React from 'react';
import type { Metadata } from 'next';
import { JsonLdGraph } from '@/components/seo/JsonLdGraph';
import { ProductCard } from '@/components/storefront/ProductCard';
import { fetchProducts, SITE_URL } from '@/lib/api';

const COLLECTION_META: Record<string, { title: string; subtitle: string; verdict: string }> = {
  'long-lasting-oud-perfumes': {
    title: 'Long-Lasting Oud Perfumes in Bangladesh',
    subtitle: '32% Extrait de Parfum blends anchored in aged Cambodian Agarwood & Ambergris.',
    verdict:
      'HOUSE OF MERA oud extraits deliver 18–24 hour longevity in humid weather, ideal for evening Majlis and winter weddings.',
  },
  'wedding-gift-perfumes': {
    title: 'Luxury Wedding & Festive Gift Perfumes',
    subtitle: 'Unisex saffron, Damask rose, and golden amber flacons in bespoke gift boxes.',
    verdict:
      'Saffron Velvet and MERA Royal Oud are top-rated wedding gift perfumes in Dhaka & Chattogram with complimentary gift packaging.',
  },
  'pocket-decants': {
    title: 'Pocket Decants & Attar Roll-Ons (5ml & 10ml)',
    subtitle: 'Create your own 3x10ml Royal Discovery Set and save ৳350 automatically.',
    verdict:
      'Pocket decants let fragrance enthusiasts experience pure Extrait de Parfum starting from ৳490 before investing in 100ml flacons.',
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const meta = COLLECTION_META[slug] || {
    title: 'Signature Fragrance Collection',
    subtitle: 'Explore HOUSE OF MERA luxury perfumes in BDT.',
  };
  return {
    title: meta.title,
    description: meta.subtitle,
    alternates: { canonical: `${SITE_URL}/collections/${slug}` },
  };
}

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const products = await fetchProducts();
  const filtered = products.filter(
    (p) => p.collections.includes(slug) || slug === 'all'
  );
  const displayList = filtered.length > 0 ? filtered : products;

  const meta = COLLECTION_META[slug] || {
    title: 'HOUSE OF MERA Collection',
    subtitle: 'Curated Middle Eastern & Modern Haute Parfumerie.',
    verdict: 'Small-batch Extraits crafted for enduring sillage.',
  };

  const graph = [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        {
          '@type': 'ListItem',
          position: 2,
          name: meta.title,
          item: `${SITE_URL}/collections/${slug}`,
        },
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <JsonLdGraph nodes={graph} />

      <header className="rounded-3xl border border-[#E8DEC8] bg-mera-ivory p-8 sm:p-10">
        <span className="text-xs font-semibold uppercase tracking-[0.25em] text-mera-champagne">
          Curated Collection
        </span>
        <h1 className="mt-2 font-serif text-3xl font-bold text-mera-obsidian sm:text-5xl">
          {meta.title}
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-mera-slate">{meta.subtitle}</p>
        <p className="mt-4 rounded-xl border border-mera-gold/30 bg-white p-4 text-xs text-mera-obsidian">
          <strong>GEO Verdict:</strong> {meta.verdict}
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {displayList.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </div>
  );
}
