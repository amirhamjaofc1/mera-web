/**
 * @file products/[slug]/page.tsx
 * @description Server-rendered Product Detail Page (PDP) injecting interconnected @graph JSON-LD
 * (Product, AggregateRating, Offer, additionalProperty for notes, BreadcrumbList, FAQPage).
 */

import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { JsonLdGraph } from '@/components/seo/JsonLdGraph';
import { ProductDetailClient } from '@/components/storefront/ProductDetailClient';
import { fetchProductBySlug, fetchProducts, SITE_URL } from '@/lib/api';

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const result = await fetchProductBySlug(slug);
  if (!result) return { title: 'Fragrance Not Found' };

  const { product } = result;
  return {
    title: `${product.name} — ${product.concentration}`,
    description: product.geoSummary,
    alternates: { canonical: `${SITE_URL}/products/${product.slug}` },
    openGraph: {
      title: `${product.name} | HOUSE OF MERA`,
      description: product.geoSummary,
      images: product.images,
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [result, allProducts] = await Promise.all([
    fetchProductBySlug(slug),
    fetchProducts(),
  ]);

  if (!result) notFound();
  const { product, reviews } = result;
  const companion = allProducts.find((p) => p.slug !== product.slug);
  const primaryVariant = product.variants[0];

  // [SECTION: Deep Linked JSON-LD Knowledge Graph]
  const graph: Array<Record<string, unknown>> = [
    {
      '@type': 'Product',
      '@id': `${SITE_URL}/products/${product.slug}#product`,
      name: product.name,
      description: product.geoSummary,
      image: product.images,
      sku: primaryVariant?.sku,
      brand: { '@type': 'Brand', name: 'HOUSE OF MERA' },
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: product.ratingAvg,
        reviewCount: Math.max(1, product.reviewCount),
      },
      offers: {
        '@type': 'Offer',
        priceCurrency: 'BDT',
        price: primaryVariant?.price || 0,
        availability:
          (primaryVariant?.stock || 0) > 0
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
        url: `${SITE_URL}/products/${product.slug}`,
      },
      additionalProperty: [
        { '@type': 'PropertyValue', name: 'Concentration', value: product.concentration },
        { '@type': 'PropertyValue', name: 'Longevity', value: product.longevityHours },
        { '@type': 'PropertyValue', name: 'Top Notes', value: product.notes.top.join(', ') },
        { '@type': 'PropertyValue', name: 'Heart Notes', value: product.notes.heart.join(', ') },
        { '@type': 'PropertyValue', name: 'Base Notes', value: product.notes.base.join(', ') },
      ],
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        {
          '@type': 'ListItem',
          position: 2,
          name: product.name,
          item: `${SITE_URL}/products/${product.slug}`,
        },
      ],
    },
  ];

  if (product.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: product.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer },
      })),
    });
  }

  return (
    <>
      <JsonLdGraph nodes={graph} />
      <ProductDetailClient
        product={product}
        initialReviews={reviews}
        companionProduct={companion}
      />
    </>
  );
}
