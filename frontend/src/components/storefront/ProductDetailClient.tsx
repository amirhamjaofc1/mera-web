'use client';

/**
 * @file ProductDetailClient.tsx
 * @description Interactive Product Detail experience:
 *  - Full Bottle / Royal Gift Set / Pocket Decant selector with live price & stock
 *  - Frequently Bought Together combo builder
 *  - Fragrance Pyramid & GEO Verdict
 *  - Dynamic FAQ Accordion & Verified Buyer Reviews
 */

import React, { useState } from 'react';
import Image from 'next/image';
import { Check, Plus, ShieldCheck, Sparkles, Star, Truck } from 'lucide-react';
import { useCart } from '@/components/layout/CartContext';
import { FragrancePyramid } from '@/components/storefront/FragrancePyramid';
import { GeoProductVerdict } from '@/components/storefront/GeoProductVerdict';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { apiFetch } from '@/lib/api';
import { formatBdt } from '@/lib/utils';
import { Product, Review } from '@/types';

interface Props {
  product: Product;
  initialReviews: Review[];
  companionProduct?: Product;
}

export function ProductDetailClient({ product, initialReviews, companionProduct }: Props) {
  const { addItem } = useCart();
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [reviewForm, setReviewForm] = useState({ authorName: '', rating: 5, title: '', comment: '' });
  const [reviewStatus, setReviewStatus] = useState('');

  const variant = product.variants[selectedVariantIdx] || product.variants[0];
  const companionDecant =
    companionProduct?.variants.find((v) => v.type === 'DECANT') || companionProduct?.variants[0];

  const handleAddPrimary = () => {
    if (!variant) return;
    addItem({
      productId: product._id,
      productName: product.name,
      slug: product.slug,
      image: product.images[0],
      sku: variant.sku,
      sizeLabel: variant.sizeLabel,
      variantType: variant.type,
      volumeMl: variant.volumeMl,
      unitPrice: variant.price,
      quantity: 1,
    });
  };

  const handleAddCombo = () => {
    handleAddPrimary();
    if (companionProduct && companionDecant) {
      addItem({
        productId: companionProduct._id,
        productName: companionProduct.name,
        slug: companionProduct.slug,
        image: companionProduct.images[0],
        sku: companionDecant.sku,
        sizeLabel: companionDecant.sizeLabel,
        variantType: companionDecant.type,
        volumeMl: companionDecant.volumeMl,
        unitPrice: companionDecant.price,
        quantity: 1,
      });
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiFetch<{ success: boolean; data: Review }>(
        `/products/${product._id}/reviews`,
        {
          method: 'POST',
          body: JSON.stringify(reviewForm),
        }
      );
      setReviews((prev) => [res.data, ...prev]);
      setReviewForm({ authorName: '', rating: 5, title: '', comment: '' });
      setReviewStatus('Thank you! Your review has been published.');
    } catch (err) {
      setReviewStatus(err instanceof Error ? err.message : 'Unable to submit review.');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-14">
      {/* [SECTION: Hero Split — Gallery & Variant Selector] */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-[#E8DEC8] bg-mera-ivory">
            <Image
              src={product.images[0]}
              alt={`${product.name} ${product.fragranceFamily} ${product.concentration}`}
              fill
              priority
              className="object-cover"
            />
            <div className="absolute left-4 top-4">
              <Badge variant="gold">{product.concentration}</Badge>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-center space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-mera-champagne">
              {product.fragranceFamily} • {product.genderProfile}
            </p>
            <h1 className="mt-2 font-serif text-4xl font-bold text-mera-obsidian sm:text-5xl">
              {product.name}
            </h1>
            <p className="mt-2 text-base text-mera-slate">{product.subtitle}</p>
            <div className="mt-3 flex items-center gap-3 text-sm">
              <span className="inline-flex items-center gap-1 font-semibold text-mera-obsidian">
                <Star className="h-4 w-4 fill-mera-gold text-mera-gold" />
                {product.ratingAvg} ({product.reviewCount} verified reviews)
              </span>
              <span className="text-mera-slate">•</span>
              <span className="text-emerald-700 font-medium">{product.longevityHours}</span>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-mera-obsidian/85">{product.description}</p>

          {/* Full Bottle / Gift Set / Pocket Decant Selector */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-mera-obsidian">
                Select Flacon or Pocket Decant
              </span>
              <span className="text-xs text-emerald-700 font-medium">
                {variant?.stock > 0 ? `${variant.stock} in stock` : 'Out of stock'}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {product.variants.map((v, idx) => {
                const active = idx === selectedVariantIdx;
                return (
                  <button
                    key={v.sku}
                    type="button"
                    onClick={() => setSelectedVariantIdx(idx)}
                    className={`flex items-center justify-between rounded-xl border p-3.5 text-left transition ${
                      active
                        ? 'border-mera-gold bg-mera-ivory ring-1 ring-mera-gold'
                        : 'border-[#E8DEC8] bg-white hover:border-mera-gold/60'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-semibold text-mera-obsidian">{v.sizeLabel}</p>
                      <p className="text-[11px] uppercase tracking-wider text-mera-slate">
                        {v.type.replace('_', ' ')}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-mera-obsidian">{formatBdt(v.price)}</p>
                      {v.compareAtPrice && (
                        <p className="text-[11px] line-through text-mera-slate">
                          {formatBdt(v.compareAtPrice)}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary CTA */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              variant="gold"
              size="lg"
              className="flex-1"
              onClick={handleAddPrimary}
              disabled={!variant || variant.stock <= 0}
            >
              Add to Royal Bag — {variant ? formatBdt(variant.price) : ''}
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-xl bg-mera-ivory p-4 text-xs text-mera-obsidian border border-[#EFE6D2]">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-mera-gold shrink-0" />
              <span>Dhaka ৳70 • Nationwide ৳130</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-mera-gold shrink-0" />
              <span>100% Authentic Extrait Guarantee</span>
            </div>
          </div>

          {/* [SECTION: Frequently Bought Together AOV Booster] */}
          {companionProduct && companionDecant && (
            <div className="rounded-2xl border border-mera-gold/40 bg-mera-ivory/70 p-4 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-mera-champagne">
                <Sparkles className="h-3.5 w-3.5 text-mera-gold" />
                Frequently Bought Together
              </div>
              <div className="flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{product.name}</span>
                  <Plus className="h-3.5 w-3.5 text-mera-slate" />
                  <span className="font-semibold">
                    {companionProduct.name} ({companionDecant.sizeLabel})
                  </span>
                </div>
                <Button variant="outline" size="sm" onClick={handleAddCombo}>
                  Add Duo ({formatBdt((variant?.price || 0) + companionDecant.price)})
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* [SECTION: Interactive Fragrance Pyramid] */}
      <FragrancePyramid notes={product.notes} />

      {/* [SECTION: GEO Quick Verdict & Comparison Matrix] */}
      <GeoProductVerdict product={product} />

      {/* [SECTION: Conversational FAQ Engine] */}
      {product.faqs.length > 0 && (
        <section aria-label="Frequently Asked Questions" className="space-y-4">
          <h2 className="font-serif text-2xl font-bold text-mera-obsidian">
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {product.faqs.map((faq) => (
              <div
                key={faq.question}
                className="rounded-xl border border-[#E8DEC8] bg-mera-ivory p-5"
              >
                <h3 className="font-serif text-lg font-semibold text-mera-obsidian">
                  {faq.question}
                </h3>
                <p className="mt-2 text-sm text-mera-slate leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* [SECTION: Verified Buyer Reviews] */}
      <section aria-label="Customer Reviews" className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="font-serif text-2xl font-bold text-mera-obsidian">
            Client Impressions ({reviews.length})
          </h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-mera-slate">
              Be the first to share your impression of {product.name}.
            </p>
          ) : (
            reviews.map((rev) => (
              <div key={rev._id} className="rounded-xl border border-[#E8DEC8] bg-white p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm text-mera-obsidian">{rev.authorName}</span>
                  {rev.isVerifiedPurchase && (
                    <Badge variant="success">
                      <Check className="h-3 w-3 mr-1" /> Verified Buyer
                    </Badge>
                  )}
                </div>
                <p className="font-serif text-base font-bold text-mera-obsidian">{rev.title}</p>
                <p className="text-sm text-mera-slate">{rev.comment}</p>
              </div>
            ))
          )}
        </div>

        <form
          onSubmit={handleReviewSubmit}
          className="rounded-2xl border border-[#E8DEC8] bg-mera-ivory p-6 space-y-3 h-fit"
        >
          <h3 className="font-serif text-xl font-bold text-mera-obsidian">Write a Review</h3>
          <Input
            placeholder="Your Name"
            required
            value={reviewForm.authorName}
            onChange={(e) => setReviewForm({ ...reviewForm, authorName: e.target.value })}
          />
          <Input
            placeholder="Review Headline"
            required
            value={reviewForm.title}
            onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
          />
          <textarea
            placeholder="Share longevity, projection, and occasion notes..."
            required
            rows={3}
            value={reviewForm.comment}
            onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
            className="w-full rounded-md border border-[#E2D6BC] bg-white p-3 text-sm focus:outline-none focus:ring-2 focus:ring-mera-gold"
          />
          <Button type="submit" variant="gold" className="w-full">
            Submit Review
          </Button>
          {reviewStatus && <p className="text-xs text-emerald-700">{reviewStatus}</p>}
        </form>
      </section>
    </div>
  );
}
