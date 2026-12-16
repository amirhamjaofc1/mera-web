'use client';

/**
 * @file ProductCard.tsx
 * @description Modern minimalist luxury perfume card:
 *  - Clean 4:5 editorial image with subtle zoom & floating longevity pill
 *  - Smooth hover Quick-Add bar over the image
 *  - Crisp note chips + BDT pricing & size metadata below
 */

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ShoppingBag, Star } from 'lucide-react';
import { useCart } from '@/components/layout/CartContext';
import { formatBdt } from '@/lib/utils';
import { Product } from '@/types';

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const primary = product.variants[0];

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!primary) return;
    addItem({
      productId: product._id,
      productName: product.name,
      slug: product.slug,
      image: product.images[0],
      sku: primary.sku,
      sizeLabel: primary.sizeLabel,
      variantType: primary.type,
      volumeMl: primary.volumeMl,
      unitPrice: primary.price,
      quantity: 1,
    });
  };

  const previewNotes = [
    product.notes.top[0],
    product.notes.heart[0],
    product.notes.base[0],
  ].filter(Boolean);

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[#ECEAE4] bg-white transition-all duration-300 hover:border-mera-gold/60 hover:shadow-[0_18px_38px_-14px_rgba(24,24,27,0.12)]"
    >
      {/* [SECTION: Full-Bleed Studio Bottle Image + Hover Quick-Add] */}
      <Link
        href={`/products/${product.slug}`}
        className="relative aspect-[4/5] overflow-hidden bg-[#FAF9F6]"
      >
        <Image
          src={product.images[0]}
          alt={`${product.name} ${product.fragranceFamily} ${product.concentration} bottle`}
          fill
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />

        {/* Top Floating Pills */}
        <div className="absolute inset-x-3 top-3 flex items-center justify-between">
          <span className="rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-mera-obsidian backdrop-blur-md">
            {product.longevityHours}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold text-mera-obsidian backdrop-blur-md">
            <Star className="h-3 w-3 fill-mera-gold text-mera-gold" />
            {product.ratingAvg}
          </span>
        </div>

        {/* Bottom Hover Quick-Add Pill */}
        <div className="absolute inset-x-3 bottom-3 translate-y-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <button
            type="button"
            onClick={handleQuickAdd}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-mera-obsidian/90 py-2.5 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-mera-gold"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Quick Add • {primary ? formatBdt(primary.price) : ''}
          </button>
        </div>
      </Link>

      {/* [SECTION: Clean Product Metadata & Olfactory Notes] */}
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5 space-y-3">
        <div className="space-y-1.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-mera-gold">
            {product.fragranceFamily}
          </p>
          <Link href={`/products/${product.slug}`} className="block">
            <h3 className="text-base font-bold tracking-tight text-mera-obsidian transition-colors group-hover:text-mera-bronze">
              {product.name}
            </h3>
          </Link>
          <p className="line-clamp-1 text-xs text-mera-slate">{previewNotes.join(' · ')}</p>
        </div>

        <div className="flex items-center justify-between border-t border-[#F3F1EC] pt-3">
          <div>
            <p className="text-[11px] text-mera-slate">{primary?.sizeLabel}</p>
            <div className="flex items-baseline gap-1.5">
              <span className="text-sm font-bold text-mera-obsidian">
                {primary ? formatBdt(primary.price) : '—'}
              </span>
              {primary?.compareAtPrice && (
                <span className="text-[11px] line-through text-mera-slate/70">
                  {formatBdt(primary.compareAtPrice)}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            aria-label={`Add ${product.name} to bag`}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] text-mera-obsidian transition hover:border-mera-gold hover:bg-mera-gold hover:text-white"
          >
            <ShoppingBag className="h-4 w-4" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
