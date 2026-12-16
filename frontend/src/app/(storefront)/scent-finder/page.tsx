/**
 * @file scent-finder/page.tsx
 * @description Interactive Scent Finder Quiz page for personalized fragrance discovery.
 */

import React from 'react';
import type { Metadata } from 'next';
import { ScentFinderQuiz } from '@/components/storefront/ScentFinderQuiz';

export const metadata: Metadata = {
  title: 'Interactive Scent Finder Quiz',
  description:
    'Find your signature HOUSE OF MERA Extrait de Parfum by fragrance family, occasion, and desired projection.',
};

export default function ScentFinderPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="text-center space-y-2">
        <span className="text-xs font-semibold uppercase tracking-[0.25em] text-mera-champagne">
          Bespoke Consultation
        </span>
        <h1 className="font-serif text-4xl font-bold text-mera-obsidian sm:text-5xl">
          The MERA Scent Finder
        </h1>
        <p className="mx-auto max-w-xl text-sm text-mera-slate">
          Select your preferred olfactory family, occasion, and sillage to reveal your ideal
          long-lasting fragrance match.
        </p>
      </div>

      <ScentFinderQuiz />
    </div>
  );
}
