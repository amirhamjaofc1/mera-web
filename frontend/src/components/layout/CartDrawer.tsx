'use client';

/**
 * @file CartDrawer.tsx
 * @description Glassmorphic slide-out shopping bag with bundle discount progress,
 * quantity controls, and direct 10-second Express Checkout link.
 */

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Sparkles, Trash2, X } from 'lucide-react';
import { useCart } from '@/components/layout/CartContext';
import { Button } from '@/components/ui/button';
import { formatBdt } from '@/lib/utils';

export function CartDrawer() {
  const {
    items,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
    subtotal,
    estimatedBundleDiscount,
  } = useCart();

  const netSubtotal = Math.max(0, subtotal - estimatedBundleDiscount);

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end no-print">
          {/* Glassmorphic Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-black/45 backdrop-blur-sm"
          />

          {/* Slide-Out Drawer */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="relative z-10 flex h-full w-full max-w-md flex-col bg-white/95 backdrop-blur-xl shadow-2xl"
            aria-label="Shopping Bag"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#E8DEC8] px-6 py-4">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-5 w-5 text-mera-gold" />
                <h2 className="font-serif text-xl font-bold text-mera-obsidian">Your Royal Bag</h2>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close Cart Drawer"
                className="rounded-full p-1.5 hover:bg-mera-ivory"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Bundle Incentive Banner */}
            <div className="bg-mera-ivory px-6 py-2.5 text-xs text-mera-obsidian border-b border-[#EFE6D2] flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-mera-gold shrink-0" />
              <span>
                {estimatedBundleDiscount > 0
                  ? `Bundle savings unlocked: ${formatBdt(estimatedBundleDiscount)} off!`
                  : 'Add 2 Full Bottles for 10% Off, or 3x10ml Decants for ৳350 Off.'}
              </span>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              {items.length === 0 ? (
                <div className="flex h-64 flex-col items-center justify-center text-center">
                  <ShoppingBag className="h-10 w-10 text-mera-gold/50 mb-3" />
                  <p className="font-serif text-lg text-mera-obsidian">Your bag is empty</p>
                  <p className="mt-1 text-xs text-mera-slate">
                    Explore our aged Cambodian Oud &amp; Saffron Extraits.
                  </p>
                  <Link href="/collections/long-lasting-oud-perfumes" onClick={closeDrawer}>
                    <Button variant="gold" size="sm" className="mt-4">
                      Explore Collection
                    </Button>
                  </Link>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.sku}
                    className="flex gap-4 rounded-xl border border-[#EFE6D2] bg-mera-ivory/50 p-3"
                  >
                    <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-white">
                      <Image
                        src={item.image}
                        alt={item.productName}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Link
                            href={`/products/${item.slug}`}
                            onClick={closeDrawer}
                            className="font-serif text-base font-semibold text-mera-obsidian hover:underline"
                          >
                            {item.productName}
                          </Link>
                          <p className="text-xs text-mera-slate">{item.sizeLabel}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.sku)}
                          aria-label={`Remove ${item.productName}`}
                          className="text-mera-slate hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-md border border-[#E2D6BC] bg-white">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.sku, item.quantity - 1)}
                            className="px-2 py-1 text-mera-obsidian hover:bg-mera-ivory"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="px-2.5 text-xs font-semibold">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.sku, item.quantity + 1)}
                            className="px-2 py-1 text-mera-obsidian hover:bg-mera-ivory"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="text-sm font-bold text-mera-obsidian">
                          {formatBdt(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer Totals & Checkout CTA */}
            {items.length > 0 && (
              <div className="border-t border-[#E8DEC8] bg-mera-ivory px-6 py-5 space-y-3">
                <div className="flex justify-between text-xs text-mera-slate">
                  <span>Subtotal</span>
                  <span>{formatBdt(subtotal)}</span>
                </div>
                {estimatedBundleDiscount > 0 && (
                  <div className="flex justify-between text-xs font-semibold text-emerald-700">
                    <span>Bundle Discount</span>
                    <span>-{formatBdt(estimatedBundleDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-bold text-mera-obsidian border-t border-[#E8DEC8] pt-2">
                  <span>Estimated Total</span>
                  <span>{formatBdt(netSubtotal)}</span>
                </div>
                <Link href="/checkout" onClick={closeDrawer} className="block">
                  <Button variant="gold" size="lg" className="w-full">
                    10-Second Express Checkout
                  </Button>
                </Link>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
