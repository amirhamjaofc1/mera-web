/**
 * @file journal/[slug]/page.tsx
 * @description GEO-optimized Scent Journal article with citation-ready Quick Answer box
 * and Article + FAQPage JSON-LD schema.
 */

import React from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { JsonLdGraph } from '@/components/seo/JsonLdGraph';
import { fetchJournalPosts, SITE_URL } from '@/lib/api';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const posts = await fetchJournalPosts();
  const post = posts.find((p) => p.slug === slug);
  if (!post) return { title: 'Article Not Found' };
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `${SITE_URL}/journal/${post.slug}` },
  };
}

export default async function JournalArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const posts = await fetchJournalPosts();
  const post = posts.find((p) => p.slug === slug);
  if (!post) notFound();

  const graph = [
    {
      '@type': 'Article',
      headline: post.title,
      description: post.excerpt,
      image: post.coverImage,
      author: { '@type': 'Organization', name: 'HOUSE OF MERA' },
      datePublished: post.publishedAt,
      mainEntityOfPage: `${SITE_URL}/journal/${post.slug}`,
    },
  ];

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <JsonLdGraph nodes={graph} />

      <header className="space-y-4">
        <span className="text-xs font-semibold uppercase tracking-[0.25em] text-mera-champagne">
          {post.tags.join(' • ')}
        </span>
        <h1 className="font-serif text-4xl font-bold text-mera-obsidian sm:text-5xl">
          {post.title}
        </h1>
        <p className="text-sm text-mera-slate">By {post.authorName}</p>
      </header>

      <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-[#E8DEC8]">
        <Image src={post.coverImage} alt={post.title} fill className="object-cover" />
      </div>

      {/* GEO Citation-Ready Quick Answer */}
      <aside className="rounded-2xl border border-mera-gold/50 bg-mera-ivory p-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-mera-champagne">
          Quick Scent Verdict
        </p>
        <p className="mt-2 text-sm leading-relaxed text-mera-obsidian font-medium">
          {post.quickAnswer}
        </p>
      </aside>

      <div className="prose prose-neutral max-w-none text-base leading-relaxed text-mera-obsidian/90 whitespace-pre-line">
        {post.contentMarkdown}
      </div>
    </article>
  );
}
