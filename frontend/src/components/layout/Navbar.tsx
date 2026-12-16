'use client';

/**
 * @file Navbar.tsx
 * @description Luxury navigation bar with <HouseOfMeraLogo />, collection links, mobile drawer,
 * and glassmorphic cart trigger badge.
 */

import React, { useState } from 'react';
import Link from 'next/link';
import { Menu, Search, ShoppingBag, Sparkles, X } from 'lucide-react';
import { HouseOfMeraLogo } from '@/components/brand/HouseOfMeraLogo';
import { useCart } from '@/components/layout/CartContext';

const NAV_LINKS = [
  { href: '/collections/long-lasting-oud-perfumes', label: 'Royal Oud' },
  { href: '/collections/wedding-gift-perfumes', label: 'Wedding & Gifts' },
  { href: '/collections/pocket-decants', label: 'Pocket Decants' },
  { href: '/scent-finder', label: 'Scent Finder' },
  { href: '/journal', label: 'Scent Journal' },
  { href: '/track', label: 'Track Order' },
];

export function Navbar() {
  const { totalCount, openDrawer } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#EFE6D2] bg-white/95 backdrop-blur-md no-print">
      {/* Top Editorial Announcement Bar */}
      <div className="bg-mera-obsidian px-4 py-1.5 text-center text-[11px] font-medium tracking-widest text-mera-gold uppercase">
        Complimentary Delivery on Orders Over ৳5,000 • Buy 2 Full Flacons &amp; Save 10%
      </div>

      <nav
        aria-label="Primary Navigation"
        className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8"
      >
        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="inline-flex items-center justify-center rounded-md p-2 text-mera-obsidian lg:hidden"
          aria-label="Open Navigation Drawer"
        >
          <Menu className="h-6 w-6" />
        </button>

        {/* Brand Logo */}
        <Link href="/" className="flex items-center" aria-label="HOUSE OF MERA Home">
          <HouseOfMeraLogo size="sm" />
        </Link>

        {/* Desktop Links */}
        <div className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-xs font-semibold uppercase tracking-[0.16em] text-mera-obsidian/85 transition-colors hover:text-mera-champagne"
            >
              {item.label}
            </Link>
          ))}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          <Link
            href="/scent-finder"
            className="hidden items-center gap-1.5 rounded-full border border-mera-gold/40 bg-mera-ivory px-3.5 py-1.5 text-xs font-medium text-mera-obsidian transition hover:border-mera-gold sm:inline-flex"
          >
            <Sparkles className="h-3.5 w-3.5 text-mera-gold" />
            Quiz
          </Link>

          <button
            type="button"
            onClick={openDrawer}
            aria-label="Open Shopping Bag"
            className="relative inline-flex items-center gap-2 rounded-full border border-mera-gold/50 bg-white px-3.5 py-2 text-xs font-semibold text-mera-obsidian transition hover:bg-mera-ivory"
          >
            <ShoppingBag className="h-4 w-4 text-mera-gold" />
            <span className="hidden sm:inline">Bag</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-mera-obsidian px-1.5 text-[10px] font-bold text-mera-gold">
              {totalCount}
            </span>
          </button>
        </div>
      </nav>

      {/* [SECTION: Mobile Slide-Out Drawer] */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex w-72 flex-col justify-between bg-white p-6 shadow-2xl">
            <div>
              <div className="flex items-center justify-between border-b border-[#EFE6D2] pb-4">
                <HouseOfMeraLogo size="sm" />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close Menu"
                >
                  <X className="h-5 w-5 text-mera-obsidian" />
                </button>
              </div>
              <div className="mt-6 flex flex-col gap-4">
                {NAV_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="font-serif text-lg font-semibold text-mera-obsidian hover:text-mera-champagne"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
            <p className="text-xs text-mera-slate">
              Middle Eastern &amp; Modern Haute Parfumerie • Dhaka, Bangladesh
            </p>
          </aside>
        </div>
      )}
    </header>
  );
}
