'use client';

/**
 * @file track/page.tsx
 * @description Public Live Order Tracking portal. Automatically reads `?query=` from URL
 * (e.g., when redirected from Express Checkout) or lets customers search by Order ID (#MERA-XXXX) or Phone.
 */

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { PackageCheck, Search, Truck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { apiFetch } from '@/lib/api';
import { formatBdt } from '@/lib/utils';
import { OrderRecord } from '@/types';

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('query') || '';

  const [query, setQuery] = useState(initialQuery);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  const runLookup = useCallback(async (q: string) => {
    if (!q.trim()) return;
    setLoading(true);
    try {
      const res = await apiFetch<{ success: boolean; data: OrderRecord[] }>(
        `/orders/track?query=${encodeURIComponent(q.trim())}`
      );
      setOrders(res.data || []);
    } catch {
      setOrders([]);
    } finally {
      setSearched(true);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
      void runLookup(initialQuery);
    }
  }, [initialQuery, runLookup]);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    await runLookup(query);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8 space-y-8">
      <div className="text-center space-y-2">
        <span className="text-xs font-semibold uppercase tracking-[0.25em] text-mera-champagne">
          Live Logistics Portal
        </span>
        <h1 className="font-sans text-4xl font-medium tracking-tight text-mera-obsidian">
          Track Your <span className="font-serif italic font-normal text-mera-champagne">Parcel</span>
        </h1>
        <p className="text-sm text-mera-slate">
          Enter your Order ID (e.g. <code>#MERA-1001</code>) or 11-digit mobile number.
        </p>
      </div>

      <form onSubmit={handleTrack} className="flex gap-3">
        <Input
          placeholder="#MERA-1001 or 01712345678"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Button type="submit" variant="gold" disabled={loading}>
          <Search className="mr-2 h-4 w-4" />
          {loading ? 'Searching...' : 'Track'}
        </Button>
      </form>

      {searched && orders.length === 0 && (
        <div className="rounded-2xl border border-[#E8DEC8] bg-mera-ivory p-6 text-center text-sm text-mera-slate">
          No matching orders found for &ldquo;{query}&rdquo;.
        </div>
      )}

      <div className="space-y-4">
        {orders.map((order) => (
          <div
            key={order._id}
            className="rounded-2xl border border-[#E8DEC8] bg-white p-6 space-y-4 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F3EDE0] pb-3">
              <div>
                <p className="font-serif text-xl font-bold text-mera-obsidian">
                  {order.orderNumber}
                </p>
                <p className="text-xs text-mera-slate">
                  {order.customer.name} • {order.customer.cityZone.replace('_', ' ')}
                </p>
              </div>
              <Badge variant={order.status === 'DELIVERED' ? 'success' : 'gold'}>
                {order.status}
              </Badge>
            </div>

            <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-mera-gold" />
                <span>
                  Courier: <strong>{order.courier.provider}</strong> ({order.courier.status})
                </span>
              </div>
              <div className="flex items-center gap-2">
                <PackageCheck className="h-4 w-4 text-mera-gold" />
                <span>
                  Tracking Code: <strong>{order.courier.trackingCode || 'Pending'}</strong>
                </span>
              </div>
            </div>

            <div className="rounded-xl bg-mera-ivory p-3.5 text-xs space-y-1">
              {order.items.map((item) => (
                <div key={item.sku} className="flex justify-between">
                  <span>
                    {item.productName} ({item.sizeLabel}) × {item.quantity}
                  </span>
                  <span className="font-semibold">{formatBdt(item.unitPrice * item.quantity)}</span>
                </div>
              ))}
              <div className="flex justify-between border-t border-[#E8DEC8] pt-2 font-bold text-mera-obsidian">
                <span>Grand Total (COD Due: {formatBdt(order.pricing.codDue)})</span>
                <span>{formatBdt(order.pricing.grandTotal)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-4 py-14 text-center text-sm text-mera-slate">
          Loading tracking portal...
        </div>
      }
    >
      <TrackOrderContent />
    </Suspense>
  );
}
