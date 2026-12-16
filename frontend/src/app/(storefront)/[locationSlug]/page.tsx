/**
 * @file [locationSlug]/page.tsx
 * @description Programmatic Local GEO Landing Pages (`/perfume-delivery-dhaka`, `/perfume-delivery-chattogram`)
 * with unique canonical URLs, delivery SLA tables, and featured fragrances.
 */

import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductCard } from '@/components/storefront/ProductCard';
import { fetchProducts, SITE_URL } from '@/lib/api';

const LOCATION_PAGES: Record<
  string,
  { city: string; shippingFee: string; eta: string; headline: string; summary: string }
> = {
  'perfume-delivery-dhaka': {
    city: 'Dhaka',
    shippingFee: '৳70 BDT (Free over ৳5,000)',
    eta: 'Same-Day / 24-Hour Express',
    headline: 'Luxury Perfume Delivery in Dhaka — Same-Day & COD',
    summary:
      'Order authentic HOUSE OF MERA Extrait de Parfum, aged Cambodian Oud, and 5ml/10ml decants anywhere in Dhaka (Banani, Gulshan, Dhanmondi, Uttara, Mirpur) with ৳70 Cash on Delivery.',
  },
  'perfume-delivery-chattogram': {
    city: 'Chattogram',
    shippingFee: '৳130 BDT (Free over ৳5,000)',
    eta: '24–48 Hours Nationwide Express',
    headline: 'Luxury Perfume Delivery in Chattogram — Express COD',
    summary:
      'Fast, insured delivery of HOUSE OF MERA Extraits and Royal Gift Sets across Chattogram via Steadfast, Pathao, and RedX with Cash on Delivery and bKash.',
  },
};

export async function generateStaticParams() {
  return Object.keys(LOCATION_PAGES).map((locationSlug) => ({ locationSlug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locationSlug: string }>;
}): Promise<Metadata> {
  const { locationSlug } = await params;
  const info = LOCATION_PAGES[locationSlug];
  if (!info) return { title: 'Not Found' };
  return {
    title: info.headline,
    description: info.summary,
    alternates: { canonical: `${SITE_URL}/${locationSlug}` },
  };
}

export default async function LocalGeoLandingPage({
  params,
}: {
  params: Promise<{ locationSlug: string }>;
}) {
  const { locationSlug } = await params;
  const info = LOCATION_PAGES[locationSlug];
  if (!info) notFound();

  const products = await fetchProducts();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <header className="rounded-3xl border border-[#E8DEC8] bg-mera-ivory p-8 sm:p-10 space-y-4">
        <span className="text-xs font-semibold uppercase tracking-[0.25em] text-mera-champagne">
          Local Delivery Hub • {info.city}
        </span>
        <h1 className="font-serif text-3xl font-bold text-mera-obsidian sm:text-5xl">
          {info.headline}
        </h1>
        <p className="max-w-2xl text-sm text-mera-slate">{info.summary}</p>

        <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-3 text-xs">
          <div className="rounded-xl bg-white p-4 border border-[#E8DEC8]">
            <p className="text-mera-slate uppercase">Delivery Charge</p>
            <p className="mt-1 font-bold text-mera-obsidian">{info.shippingFee}</p>
          </div>
          <div className="rounded-xl bg-white p-4 border border-[#E8DEC8]">
            <p className="text-mera-slate uppercase">Estimated Arrival</p>
            <p className="mt-1 font-bold text-mera-obsidian">{info.eta}</p>
          </div>
          <div className="rounded-xl bg-white p-4 border border-[#E8DEC8]">
            <p className="text-mera-slate uppercase">Payment Options</p>
            <p className="mt-1 font-bold text-mera-obsidian">COD, bKash, Nagad, SSLCommerz</p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {products.slice(0, 4).map((p) => (
          <ProductCard key={p._id} product={p} />
        ))}
      </div>
    </div>
  );
}
