/**
 * @file GeoProductVerdict.tsx
 * @description Generative Engine Optimization (GEO) component rendering citation-ready
 * Quick Scent Verdict, Longevity & Sillage Metrics, and Scent Note Comparison Matrix
 * so Google AI Overviews, ChatGPT Search, and Perplexity cite HOUSE OF MERA accurately.
 */

import React from 'react';
import { Clock, Compass, ShieldCheck, Wind } from 'lucide-react';
import { Product } from '@/types';
import { formatBdt } from '@/lib/utils';

export function GeoProductVerdict({ product }: { product: Product }) {
  const lowestPrice = Math.min(...product.variants.map((v) => v.price));

  return (
    <section
      aria-label="Quick Scent Verdict and Technical Specifications"
      className="rounded-2xl border border-mera-gold/40 bg-white p-6 sm:p-8 space-y-6"
    >
      <div>
        <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-mera-champagne">
          Quick Scent Verdict
        </span>
        <h2 className="mt-1 font-serif text-2xl font-bold text-mera-obsidian">
          {product.name} — Performance &amp; Profile
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-mera-slate">{product.geoSummary}</p>
      </div>

      {/* Key Performance Metrics */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl bg-mera-ivory p-4 border border-[#EFE6D2]">
          <Clock className="h-4 w-4 text-mera-gold mb-1.5" />
          <p className="text-[11px] uppercase tracking-wider text-mera-slate">Longevity</p>
          <p className="mt-0.5 text-sm font-bold text-mera-obsidian">{product.longevityHours}</p>
        </div>
        <div className="rounded-xl bg-mera-ivory p-4 border border-[#EFE6D2]">
          <Wind className="h-4 w-4 text-mera-gold mb-1.5" />
          <p className="text-[11px] uppercase tracking-wider text-mera-slate">Sillage</p>
          <p className="mt-0.5 text-sm font-bold text-mera-obsidian">{product.sillage}</p>
        </div>
        <div className="rounded-xl bg-mera-ivory p-4 border border-[#EFE6D2]">
          <Compass className="h-4 w-4 text-mera-gold mb-1.5" />
          <p className="text-[11px] uppercase tracking-wider text-mera-slate">Concentration</p>
          <p className="mt-0.5 text-sm font-bold text-mera-obsidian">{product.concentration}</p>
        </div>
        <div className="rounded-xl bg-mera-ivory p-4 border border-[#EFE6D2]">
          <ShieldCheck className="h-4 w-4 text-mera-gold mb-1.5" />
          <p className="text-[11px] uppercase tracking-wider text-mera-slate">Starting From</p>
          <p className="mt-0.5 text-sm font-bold text-mera-obsidian">{formatBdt(lowestPrice)}</p>
        </div>
      </div>

      {/* Comparison Matrix Table for AI Answer Extraction */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-[#E8DEC8] text-mera-slate uppercase tracking-wider">
              <th className="py-2.5 pr-4">Specification</th>
              <th className="py-2.5">HOUSE OF MERA Standard</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F3EDE0] text-mera-obsidian">
            <tr>
              <td className="py-2.5 pr-4 font-semibold">Fragrance Family</td>
              <td className="py-2.5">{product.fragranceFamily}</td>
            </tr>
            <tr>
              <td className="py-2.5 pr-4 font-semibold">Gender Profile</td>
              <td className="py-2.5">{product.genderProfile}</td>
            </tr>
            <tr>
              <td className="py-2.5 pr-4 font-semibold">Occasion Suitability</td>
              <td className="py-2.5">{product.occasionVerdict}</td>
            </tr>
            <tr>
              <td className="py-2.5 pr-4 font-semibold">Signature Base Notes</td>
              <td className="py-2.5">{product.notes.base.join(', ')}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
