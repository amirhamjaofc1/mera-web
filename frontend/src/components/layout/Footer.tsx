/**
 * @file Footer.tsx
 * @description Editorial footer featuring <HouseOfMeraLogo />, local GEO delivery links,
 * curated collections, and AI/SEO sitemap links.
 */

import React from 'react';
import Link from 'next/link';
import { HouseOfMeraLogo } from '@/components/brand/HouseOfMeraLogo';

export function Footer() {
  return (
    <footer className="border-t border-[#E8DEC8] bg-mera-ivory text-mera-obsidian no-print">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="space-y-4">
            <HouseOfMeraLogo size="md" className="items-start" />
            <p className="text-sm leading-relaxed text-mera-slate">
              Middle Eastern &amp; Modern Haute Parfumerie. Small-batch Extrait de Parfum &amp;
              pocket decants crafted for extraordinary longevity.
            </p>
          </div>

          <div>
            <h4 className="font-serif text-base font-bold uppercase tracking-wider text-mera-obsidian">
              Collections
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-mera-slate">
              <li>
                <Link href="/collections/long-lasting-oud-perfumes" className="hover:text-mera-champagne">
                  Long-Lasting Oud Perfumes
                </Link>
              </li>
              <li>
                <Link href="/collections/wedding-gift-perfumes" className="hover:text-mera-champagne">
                  Wedding Gift Flacons
                </Link>
              </li>
              <li>
                <Link href="/collections/pocket-decants" className="hover:text-mera-champagne">
                  Pocket Decants (5ml &amp; 10ml)
                </Link>
              </li>
              <li>
                <Link href="/scent-finder" className="hover:text-mera-champagne">
                  Interactive Scent Finder
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-base font-bold uppercase tracking-wider text-mera-obsidian">
              Delivery &amp; Client Care
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-mera-slate">
              <li>
                <Link href="/track" className="hover:text-mera-champagne">
                  Live Order Tracking
                </Link>
              </li>
              <li>
                <Link href="/perfume-delivery-dhaka" className="hover:text-mera-champagne">
                  Same-Day Delivery Dhaka
                </Link>
              </li>
              <li>
                <Link href="/perfume-delivery-chattogram" className="hover:text-mera-champagne">
                  Express Delivery Chattogram
                </Link>
              </li>
              <li>
                <Link href="/checkout" className="hover:text-mera-champagne">
                  10-Second Express Checkout
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-base font-bold uppercase tracking-wider text-mera-obsidian">
              Editorial &amp; AI Index
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-mera-slate">
              <li>
                <Link href="/journal" className="hover:text-mera-champagne">
                  The Scent Journal
                </Link>
              </li>
              <li>
                <Link href="/llms.txt" className="hover:text-mera-champagne">
                  llms.txt (AI Search Index)
                </Link>
              </li>
              <li>
                <Link href="/sitemap.xml" className="hover:text-mera-champagne">
                  XML Sitemap
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#E8DEC8] pt-6 text-xs text-mera-slate sm:flex-row">
          <p>© {new Date().getFullYear()} HOUSE OF MERA. All rights reserved.</p>
          <p>Banani Flagship Boutique, Dhaka • Cash on Delivery, bKash, Nagad &amp; SSLCommerz</p>
        </div>
      </div>
    </footer>
  );
}
