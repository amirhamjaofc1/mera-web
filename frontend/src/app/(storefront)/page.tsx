/**
 * @file page.tsx (Home)
 * @description Focused, conversion-driven HOUSE OF MERA storefront landing page:
 *  1. Layered Editorial Hero (`HeroEditorialShowcase`)
 *  2. Signature Fragrances Grid (immediately shoppable)
 *  3. Circular Olfactory Ritual Showcase (notes & longevity)
 *  4. Curated Occasion & Decant Collections
 */

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Award, Droplets, Sparkles, Wind } from 'lucide-react';
import { HeroEditorialShowcase } from '@/components/storefront/HeroEditorialShowcase';
import { LiveOrderToast } from '@/components/storefront/LiveOrderToast';
import { FadeUpReveal, StaggerGrid, StaggerItem } from '@/components/storefront/MotionPrimitives';
import { ProductCard } from '@/components/storefront/ProductCard';
import { fetchProducts } from '@/lib/api';
import { MERA_MEDIA } from '@/lib/media';

export const revalidate = 60;

export default async function HomePage() {
  const products = await fetchProducts();
  const featured = products.slice(0, 4);

  return (
    <>
      <LiveOrderToast />

      {/* [SECTION 1: Layered Editorial Hero] */}
      <HeroEditorialShowcase />

      {/* [SECTION 2: Signature Fragrances Grid — Immediately Shoppable] */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeUpReveal className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-mera-champagne">
                Signature Creations
              </span>
              <h2 className="mt-1 font-sans text-3xl font-medium tracking-tight text-mera-obsidian sm:text-4xl">
                The Royal House{' '}
                <span className="font-serif italic font-normal text-mera-champagne">
                  Collection
                </span>
              </h2>
            </div>
            <Link
              href="/collections/long-lasting-oud-perfumes"
              className="text-xs font-semibold uppercase tracking-[0.18em] text-mera-obsidian hover:text-mera-champagne"
            >
              View All Fragrances →
            </Link>
          </FadeUpReveal>

          <StaggerGrid className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((product) => (
              <StaggerItem key={product._id}>
                <ProductCard product={product} />
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* [SECTION 3: Circular Centerpiece — Olfactory Craft & Longevity] */}
      <section className="border-y border-[#EFEAE0] bg-[#FAF8F4] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <FadeUpReveal className="mb-12 text-center">
            <h2 className="font-sans text-3xl font-medium tracking-tight text-mera-obsidian sm:text-4xl">
              The MERA olfactory <br />
              <span className="font-serif italic font-normal text-mera-champagne">ritual</span>
            </h2>
          </FadeUpReveal>

          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="space-y-8 lg:col-span-4">
              <FadeUpReveal className="space-y-2">
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-mera-gold/40 bg-white">
                  <Sparkles className="h-4 w-4 text-mera-champagne" />
                </div>
                <h3 className="font-sans text-sm font-semibold text-mera-obsidian">
                  Luminous Saffron Opening
                </h3>
                <p className="text-xs leading-relaxed text-mera-slate">
                  Kashmiri saffron, Calabrian bergamot, and cardamom create an unmistakable first
                  impression within seconds.
                </p>
              </FadeUpReveal>

              <FadeUpReveal delay={0.1} className="space-y-2">
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-mera-gold/40 bg-white">
                  <Droplets className="h-4 w-4 text-mera-champagne" />
                </div>
                <h3 className="font-sans text-sm font-semibold text-mera-obsidian">
                  32% Extrait &amp; Aged Oud
                </h3>
                <p className="text-xs leading-relaxed text-mera-slate">
                  Deep Cambodian agarwood and Damask rose macerated for 6 weeks for rich,
                  non-harsh projection.
                </p>
              </FadeUpReveal>
            </div>

            <FadeUpReveal className="flex justify-center lg:col-span-4">
              <div className="relative h-64 w-64 overflow-hidden rounded-full border-4 border-white shadow-[0_25px_50px_-12px_rgba(17,16,15,0.2)] sm:h-72 sm:w-72">
                <Image
                  src={MERA_MEDIA.royalOud}
                  alt="HOUSE OF MERA Royal Oud Bottle"
                  fill
                  className="object-cover"
                />
              </div>
            </FadeUpReveal>

            <div className="space-y-8 lg:col-span-4">
              <FadeUpReveal className="space-y-2">
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-mera-gold/40 bg-white">
                  <Wind className="h-4 w-4 text-mera-champagne" />
                </div>
                <h3 className="font-sans text-sm font-semibold text-mera-obsidian">
                  18–24h Humid-Climate Sillage
                </h3>
                <p className="text-xs leading-relaxed text-mera-slate">
                  Formulated to hold its trail on skin and fabric through Dhaka &amp; Chattogram
                  weather.
                </p>
              </FadeUpReveal>

              <FadeUpReveal delay={0.1} className="space-y-2">
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-mera-gold/40 bg-white">
                  <Award className="h-4 w-4 text-mera-champagne" />
                </div>
                <h3 className="font-sans text-sm font-semibold text-mera-obsidian">
                  5ml–100ml Flacons &amp; Gift Sets
                </h3>
                <p className="text-xs leading-relaxed text-mera-slate">
                  Try 5ml/10ml pocket decants or gift a gold-embossed 100ml flacon with nationwide
                  COD.
                </p>
              </FadeUpReveal>
            </div>
          </div>
        </div>
      </section>

      {/* [SECTION 4: Curated Shop by Occasion & Decants] */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeUpReveal className="mb-10 text-center">
            <h2 className="font-sans text-3xl font-medium tracking-tight text-mera-obsidian">
              Shop by <span className="font-serif italic font-normal text-mera-champagne">Occasion</span>
            </h2>
          </FadeUpReveal>

          <StaggerGrid className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                title: 'Long-Lasting Oud Perfumes',
                desc: 'Aged Cambodian agarwood & smoky resins built for 18–24h sillage.',
                href: '/collections/long-lasting-oud-perfumes',
              },
              {
                title: 'Wedding & Festive Gift Sets',
                desc: 'Gold-foil magnetic flacons & royal saffron blends for ceremonial gifting.',
                href: '/collections/wedding-gift-perfumes',
              },
              {
                title: 'Pocket Decants & Roll-Ons',
                desc: '5ml & 10ml travel atomizers. Build a 3x10ml Discovery Set & save ৳350.',
                href: '/collections/pocket-decants',
              },
            ].map((col) => (
              <StaggerItem key={col.href}>
                <Link
                  href={col.href}
                  className="group block h-full rounded-2xl border border-[#EAE2D3] bg-mera-ivory/50 p-7 transition-all duration-300 hover:-translate-y-1 hover:border-mera-gold hover:bg-white hover:shadow-lg"
                >
                  <h3 className="font-sans text-lg font-semibold text-mera-obsidian group-hover:text-mera-champagne">
                    {col.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-mera-slate">{col.desc}</p>
                  <span className="mt-4 inline-block text-xs font-semibold uppercase tracking-[0.2em] text-mera-gold">
                    Explore →
                  </span>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>
    </>
  );
}
