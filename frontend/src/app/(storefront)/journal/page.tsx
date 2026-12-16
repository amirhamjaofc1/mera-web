/**
 * @file journal/page.tsx
 * @description The Scent Journal editorial index featuring GEO-optimized fragrance guides.
 */

import React from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { fetchJournalPosts } from '@/lib/api';

export const metadata: Metadata = {
  title: 'The Scent Journal — Fragrance Guides & Perfumery Notes',
  description:
    'Expert guides on Extrait de Parfum longevity in humid climates, Cambodian Oud, and luxury wedding gift perfumes.',
};

export default async function JournalIndexPage() {
  const posts = await fetchJournalPosts();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <header className="text-center space-y-2">
        <span className="text-xs font-semibold uppercase tracking-[0.25em] text-mera-champagne">
          Editorial &amp; Olfactory Notes
        </span>
        <h1 className="font-serif text-4xl font-bold text-mera-obsidian sm:text-5xl">
          The Scent Journal
        </h1>
      </header>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        {posts.map((post) => (
          <article
            key={post._id}
            className="overflow-hidden rounded-2xl border border-[#E8DEC8] bg-white shadow-sm transition hover:border-mera-gold"
          >
            <Link href={`/journal/${post.slug}`} className="block relative aspect-[16/10]">
              <Image src={post.coverImage} alt={post.title} fill className="object-cover" />
            </Link>
            <div className="p-6 space-y-3">
              <div className="flex flex-wrap gap-2">
                {post.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-full bg-mera-ivory px-2.5 py-0.5 text-[11px] font-semibold text-mera-champagne"
                  >
                    {t}
                  </span>
                ))}
              </div>
              <Link href={`/journal/${post.slug}`}>
                <h2 className="font-serif text-2xl font-bold text-mera-obsidian hover:text-mera-champagne">
                  {post.title}
                </h2>
              </Link>
              <p className="text-sm text-mera-slate">{post.excerpt}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
