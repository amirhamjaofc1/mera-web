'use client';

/**
 * @file FragrancePyramid.tsx
 * @description Animated interactive visual breakdown of Top, Heart, and Base notes
 * with scroll-triggered Framer Motion reveals.
 */

import React from 'react';
import { motion } from 'framer-motion';
import { Flame, Flower2, Sparkles } from 'lucide-react';

interface FragrancePyramidProps {
  notes: {
    top: string[];
    heart: string[];
    base: string[];
  };
}

export function FragrancePyramid({ notes }: FragrancePyramidProps) {
  const tiers = [
    {
      label: 'Top Notes',
      timing: 'First 15–30 Minutes',
      icon: Sparkles,
      items: notes.top,
      width: 'max-w-md',
    },
    {
      label: 'Heart Notes',
      timing: 'Hours 1–6 (Core Aura)',
      icon: Flower2,
      items: notes.heart,
      width: 'max-w-xl',
    },
    {
      label: 'Base Notes',
      timing: 'Hours 6–24+ (Dry-Down)',
      icon: Flame,
      items: notes.base,
      width: 'max-w-2xl',
    },
  ];

  return (
    <section
      aria-label="Fragrance Pyramid"
      className="rounded-3xl border border-[#EAE2D3] bg-mera-ivory p-6 sm:p-10"
    >
      <div className="mb-8 text-center">
        <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-mera-champagne">
          Olfactory Architecture
        </span>
        <h2 className="mt-1.5 font-serif text-3xl font-semibold text-mera-obsidian">
          Interactive Fragrance <span className="italic font-normal">Pyramid</span>
        </h2>
      </div>

      <div className="flex flex-col items-center gap-4">
        {tiers.map((tier, idx) => {
          const Icon = tier.icon;
          return (
            <motion.div
              key={tier.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5, delay: idx * 0.12, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ scale: 1.015 }}
              className={`w-full ${tier.width} rounded-2xl border border-mera-gold/35 bg-white/90 p-5 shadow-sm backdrop-blur-md transition-colors hover:border-mera-gold`}
            >
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4 text-mera-gold" />
                  <h3 className="font-serif text-lg font-semibold text-mera-obsidian">
                    {tier.label}
                  </h3>
                </div>
                <span className="text-[11px] font-medium text-mera-slate">{tier.timing}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {tier.items.map((note) => (
                  <span
                    key={note}
                    className="rounded-full border border-[#EAE2D3] bg-mera-ivory px-3.5 py-1 text-xs font-medium text-mera-obsidian"
                  >
                    {note}
                  </span>
                ))}
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
