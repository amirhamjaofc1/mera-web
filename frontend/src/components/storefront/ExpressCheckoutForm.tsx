'use client';

/**
 * @file ExpressCheckoutForm.tsx
 * @description 10-Second One-Page Express Checkout (F-Commerce Style):
 *  - No mandatory login required
 *  - Live server-side promo & bundle calculation (`POST /checkout/calculate`)
 *  - Debounced abandoned-checkout lead capture (`POST /checkout/incomplete`)
 *  - Inside/Outside Dhaka auto-calculated shipping + COD / Partial Advance / bKash / Nagad / SSLCommerz
 */

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Lock, ShieldCheck } from 'lucide-react';
import { useCart } from '@/components/layout/CartContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { apiFetch } from '@/lib/api';
import { formatBdt } from '@/lib/utils';

type CityZone = 'INSIDE_DHAKA' | 'OUTSIDE_DHAKA';
type PaymentMethod = 'COD' | 'PARTIAL_ADVANCE' | 'BKASH' | 'NAGAD' | 'SSLCOMMERZ';

export function ExpressCheckoutForm() {
  const { items, subtotal, estimatedBundleDiscount, clearCart } = useCart();
  const sessionRef = useRef<string>('');

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [cityZone, setCityZone] = useState<CityZone>('INSIDE_DHAKA');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD');
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [promoDiscount, setPromoDiscount] = useState(0);
  const [promoMessage, setPromoMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderNumber: string;
    grandTotal: number;
    codDue: number;
  } | null>(null);

  useEffect(() => {
    sessionRef.current = `mera-sess-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  }, []);

  // [SECTION: Debounced Incomplete Order / Abandoned Checkout Capture]
  useEffect(() => {
    if (phone.trim().length < 6) return;
    const timer = setTimeout(() => {
      void apiFetch('/checkout/incomplete', {
        method: 'POST',
        body: JSON.stringify({
          sessionId: sessionRef.current,
          name,
          phone,
          address,
          cityZone,
          items: items.map((i) => ({ productId: i.productId, sku: i.sku, quantity: i.quantity })),
        }),
      }).catch(() => undefined);
    }, 800);
    return () => clearTimeout(timer);
  }, [name, phone, address, cityZone, items]);

  const handleApplyPromo = async () => {
    if (!promoCode.trim() || items.length === 0) return;
    setPromoMessage('');
    try {
      const res = await apiFetch<{
        success: boolean;
        data: { promoDiscount: number; appliedAffiliateCode?: string };
      }>('/checkout/calculate', {
        method: 'POST',
        body: JSON.stringify({
          items: items.map((i) => ({ productId: i.productId, sku: i.sku, quantity: i.quantity })),
          cityZone,
          promoCode: promoCode.trim(),
        }),
      });
      setPromoDiscount(res.data.promoDiscount);
      setAppliedPromo(res.data.appliedAffiliateCode || promoCode.trim().toUpperCase());
      setPromoMessage(`Code ${promoCode.trim().toUpperCase()} applied (-${formatBdt(res.data.promoDiscount)})`);
    } catch (err) {
      setPromoDiscount(0);
      setAppliedPromo('');
      setPromoMessage(err instanceof Error ? err.message : 'Invalid promo code.');
    }
  };

  const netMerch = Math.max(0, subtotal - estimatedBundleDiscount - promoDiscount);
  const shippingFee = netMerch >= 5000 ? 0 : cityZone === 'INSIDE_DHAKA' ? 70 : 130;
  const grandTotal = netMerch + shippingFee;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await apiFetch<{
        success: boolean;
        data: { orderNumber: string; grandTotal: number; codDue: number };
      }>('/checkout/order', {
        method: 'POST',
        body: JSON.stringify({
          sessionId: sessionRef.current,
          name,
          phone,
          address,
          cityZone,
          paymentMethod,
          promoCode: appliedPromo || promoCode.trim() || undefined,
          items: items.map((i) => ({
            productId: i.productId,
            sku: i.sku,
            quantity: i.quantity,
          })),
        }),
      });

      setConfirmedOrder(res.data);
      clearCart();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not complete order.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-mera-gold bg-mera-ivory p-8 text-center space-y-4">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
        <h2 className="font-serif text-3xl font-bold text-mera-obsidian">
          Order Confirmed: {confirmedOrder.orderNumber}
        </h2>
        <p className="text-sm text-mera-slate">
          Thank you for choosing HOUSE OF MERA. Total: <strong>{formatBdt(confirmedOrder.grandTotal)}</strong>{' '}
          (COD Due: <strong>{formatBdt(confirmedOrder.codDue)}</strong>).
        </p>
        <div className="pt-2 flex justify-center gap-3">
          <Link href={`/track?query=${encodeURIComponent(confirmedOrder.orderNumber)}`}>
            <Button variant="gold">Track Live Parcel</Button>
          </Link>
          <Link href="/">
            <Button variant="outline">Continue Shopping</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Left: 10-Second Guest Form */}
      <div className="lg:col-span-7 rounded-2xl border border-[#E8DEC8] bg-white p-6 sm:p-8 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-sans text-2xl font-semibold text-mera-obsidian">
            10-Second Express Checkout
          </h2>
          <span className="inline-flex items-center gap-1 text-xs text-emerald-700 font-medium">
            <Lock className="h-3.5 w-3.5" /> No Login Required
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-mera-slate">
              Full Name *
            </label>
            <Input
              required
              placeholder="e.g. Ayman Siddique"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5"
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-mera-slate">
              Mobile Number (BD) *
            </label>
            <Input
              required
              placeholder="01XXXXXXXXX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1.5"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-mera-slate">
            Delivery Zone *
          </label>
          <div className="mt-1.5 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setCityZone('INSIDE_DHAKA')}
              className={`rounded-xl border p-3 text-left text-xs font-semibold transition ${
                cityZone === 'INSIDE_DHAKA'
                  ? 'border-mera-gold bg-mera-ivory ring-1 ring-mera-gold'
                  : 'border-[#E2D6BC]'
              }`}
            >
              Inside Dhaka City (৳70)
            </button>
            <button
              type="button"
              onClick={() => setCityZone('OUTSIDE_DHAKA')}
              className={`rounded-xl border p-3 text-left text-xs font-semibold transition ${
                cityZone === 'OUTSIDE_DHAKA'
                  ? 'border-mera-gold bg-mera-ivory ring-1 ring-mera-gold'
                  : 'border-[#E2D6BC]'
              }`}
            >
              Outside Dhaka (৳130)
            </button>
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-mera-slate">
            Full Delivery Address *
          </label>
          <Input
            required
            placeholder="House, Road, Area, Thana / District"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="mt-1.5"
          />
        </div>

        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-mera-slate">
            Payment Option
          </label>
          <div className="mt-1.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {(
              [
                ['COD', 'Cash on Delivery'],
                ['PARTIAL_ADVANCE', 'Delivery Advance + COD'],
                ['BKASH', 'bKash'],
                ['NAGAD', 'Nagad'],
                ['SSLCOMMERZ', 'Card / SSLCommerz'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setPaymentMethod(val)}
                className={`rounded-lg border px-3 py-2.5 text-xs font-semibold transition ${
                  paymentMethod === val
                    ? 'border-mera-gold bg-mera-ivory text-mera-obsidian ring-1 ring-mera-gold'
                    : 'border-[#E2D6BC] text-mera-slate'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-mera-slate">
            Promo / Influencer Code (Optional)
          </label>
          <div className="mt-1.5 flex gap-2">
            <Input
              placeholder="e.g. MERA10 or ZAYAN15"
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
            />
            <Button type="button" variant="outline" onClick={handleApplyPromo}>
              Apply
            </Button>
          </div>
          {promoMessage && (
            <p className={`mt-1.5 text-xs ${promoDiscount > 0 ? 'text-emerald-700' : 'text-red-600'}`}>
              {promoMessage}
            </p>
          )}
        </div>

        {error && <p className="rounded-lg bg-red-50 p-3 text-xs text-red-700">{error}</p>}

        <Button
          type="submit"
          variant="gold"
          size="lg"
          className="w-full"
          disabled={submitting || items.length === 0}
        >
          {submitting
            ? 'Confirming Royal Order...'
            : `Confirm Order — ${formatBdt(grandTotal)}`}
        </Button>
      </div>

      {/* Right: Order Summary */}
      <aside className="lg:col-span-5 rounded-2xl border border-[#E8DEC8] bg-mera-ivory p-6 space-y-4 h-fit">
        <h3 className="font-sans text-lg font-semibold text-mera-obsidian">Order Summary</h3>
        {items.length === 0 ? (
          <p className="text-sm text-mera-slate">
            Your bag is empty. Add a fragrance before checking out.
          </p>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div key={item.sku} className="flex justify-between text-xs">
                <span>
                  {item.productName} ({item.sizeLabel}) × {item.quantity}
                </span>
                <span className="font-semibold">{formatBdt(item.unitPrice * item.quantity)}</span>
              </div>
            ))}
            <div className="border-t border-[#E8DEC8] pt-3 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatBdt(subtotal)}</span>
              </div>
              {estimatedBundleDiscount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Bundle Savings</span>
                  <span>-{formatBdt(estimatedBundleDiscount)}</span>
                </div>
              )}
              {promoDiscount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Promo ({appliedPromo})</span>
                  <span>-{formatBdt(promoDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Delivery Charge</span>
                <span>{shippingFee === 0 ? 'FREE' : formatBdt(shippingFee)}</span>
              </div>
              <div className="flex justify-between border-t border-[#E8DEC8] pt-2 text-base font-bold text-mera-obsidian">
                <span>Grand Total</span>
                <span>{formatBdt(grandTotal)}</span>
              </div>
            </div>
          </div>
        )}
        <div className="flex items-center gap-2 text-[11px] text-mera-slate pt-2">
          <ShieldCheck className="h-4 w-4 text-mera-gold shrink-0" />
          <span>Server-verified pricing &amp; tamper-proof BDT checkout.</span>
        </div>
      </aside>
    </form>
  );
}
