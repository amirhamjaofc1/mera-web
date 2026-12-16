/**
 * @file checkout/page.tsx
 * @description 10-Second One-Page Express Checkout page (F-Commerce style).
 */

import React from 'react';
import type { Metadata } from 'next';
import { ExpressCheckoutForm } from '@/components/storefront/ExpressCheckoutForm';

export const metadata: Metadata = {
  title: '10-Second Express Checkout',
  description:
    'Complete your HOUSE OF MERA fragrance order in 10 seconds with Cash on Delivery, bKash, Nagad, or SSLCommerz.',
};

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <ExpressCheckoutForm />
    </div>
  );
}
