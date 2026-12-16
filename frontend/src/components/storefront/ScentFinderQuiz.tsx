'use client';

/**
 * @file ScentFinderQuiz.tsx
 * @description Interactive Scent Finder Quiz filtering by Fragrance Family, Occasion,
 * Longevity, and Projection, calling `POST /api/v1/products/scent-finder`.
 */

import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { ProductCard } from '@/components/storefront/ProductCard';
import { Button } from '@/components/ui/button';
import { apiFetch, FALLBACK_PRODUCTS } from '@/lib/api';
import { Product } from '@/types';

const FAMILIES = ['Royal Oud', 'Amber & Musk', 'Floral & Saffron', 'Woody', 'Fresh Citrus'] as const;
const OCCASIONS = ['Majlis/Evening', 'Wedding/Festive', 'Office', 'Daily'] as const;
const PROJECTIONS = ['Moderate', 'Strong', 'Enormous'] as const;

export function ScentFinderQuiz() {
  const [family, setFamily] = useState<string>('Royal Oud');
  const [occasion, setOccasion] = useState<string>('Wedding/Festive');
  const [projection, setProjection] = useState<string>('Strong');
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  const handleMatch = async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ success: boolean; recommendations: Product[] }>(
        '/products/scent-finder',
        {
          method: 'POST',
          body: JSON.stringify({ fragranceFamily: family, occasion, projection }),
        }
      );
      setResults(res.recommendations);
    } catch {
      setResults(FALLBACK_PRODUCTS.slice(0, 3));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-10">
      <div className="rounded-3xl border border-[#E8DEC8] bg-mera-ivory p-6 sm:p-10 space-y-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-mera-champagne">
            1. Preferred Fragrance Family
          </p>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {FAMILIES.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFamily(f)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  family === f
                    ? 'luxury-gold-btn'
                    : 'border border-[#E2D6BC] bg-white text-mera-obsidian hover:border-mera-gold'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-mera-champagne">
            2. Primary Occasion
          </p>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {OCCASIONS.map((o) => (
              <button
                key={o}
                type="button"
                onClick={() => setOccasion(o)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  occasion === o
                    ? 'luxury-gold-btn'
                    : 'border border-[#E2D6BC] bg-white text-mera-obsidian hover:border-mera-gold'
                }`}
              >
                {o}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-mera-champagne">
            3. Desired Projection &amp; Sillage
          </p>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {PROJECTIONS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setProjection(p)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  projection === p
                    ? 'luxury-gold-btn'
                    : 'border border-[#E2D6BC] bg-white text-mera-obsidian hover:border-mera-gold'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <Button variant="gold" size="lg" onClick={handleMatch} disabled={loading}>
          <Sparkles className="mr-2 h-4 w-4" />
          {loading ? 'Curating Your Bespoke Match...' : 'Reveal My Signature Scent'}
        </Button>
      </div>

      {results.length > 0 && (
        <div className="space-y-5">
          <h2 className="font-serif text-3xl font-bold text-mera-obsidian">
            Your Bespoke HOUSE OF MERA Matches
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {results.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
