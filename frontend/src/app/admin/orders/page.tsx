'use client';

/**
 * @file admin/orders/page.tsx
 * @description Order management with Customer Fraud Risk badges, 1-click Steadfast/Pathao/RedX
 * courier dispatch, status transitions, and Thermal Shipping Label / PDF Invoice printing.
 */

import React, { useEffect, useState } from 'react';
import { Printer, Send } from 'lucide-react';
import { ThermalLabelPrint } from '@/components/admin/ThermalLabelPrint';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { apiFetch } from '@/lib/api';
import { formatBdt } from '@/lib/utils';
import { OrderRecord } from '@/types';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [printOrder, setPrintOrder] = useState<OrderRecord | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadOrders = () => {
    apiFetch<{ success: boolean; data: OrderRecord[] }>('/admin/orders')
      .then((res) => setOrders(res.data))
      .catch(() => undefined);
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleDispatch = async (orderId: string, provider: 'STEADFAST' | 'PATHAO' | 'REDX') => {
    setBusyId(orderId);
    try {
      await apiFetch(`/admin/orders/${orderId}/dispatch`, {
        method: 'POST',
        body: JSON.stringify({ provider }),
      });
      loadOrders();
    } finally {
      setBusyId(null);
    }
  };

  const handleStatusChange = async (orderId: string, status: string) => {
    setBusyId(orderId);
    try {
      await apiFetch(`/admin/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      loadOrders();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {printOrder && <ThermalLabelPrint order={printOrder} onClose={() => setPrintOrder(null)} />}

      <div>
        <h1 className="font-serif text-3xl font-bold text-mera-obsidian">
          Orders, Fraud Risk &amp; 1-Click Courier
        </h1>
        <p className="text-xs text-mera-slate">
          Evaluate phone return history before dispatching to Steadfast, Pathao, or RedX.
        </p>
      </div>

      <div className="space-y-4">
        {orders.map((order) => (
          <div
            key={order._id}
            className="rounded-2xl border border-[#E8DEC8] bg-white p-5 space-y-3 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-serif text-lg font-bold">{order.orderNumber}</span>
                  <Badge variant="outline">{order.source}</Badge>
                  <Badge
                    variant={
                      order.fraudRisk.level === 'HIGH'
                        ? 'danger'
                        : order.fraudRisk.level === 'MEDIUM'
                        ? 'warning'
                        : 'success'
                    }
                  >
                    Fraud Risk: {order.fraudRisk.level} ({order.fraudRisk.score})
                  </Badge>
                </div>
                <p className="text-xs text-mera-slate mt-0.5">
                  {order.customer.name} • {order.customer.phone} • {order.customer.address}
                </p>
              </div>

              <div className="text-right">
                <p className="font-bold text-base">{formatBdt(order.pricing.grandTotal)}</p>
                <p className="text-[11px] text-mera-slate">
                  Status: <strong>{order.status}</strong> • Courier:{' '}
                  <strong>{order.courier.provider}</strong>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-[#F3EDE0] pt-3">
              {(['STEADFAST', 'PATHAO', 'REDX'] as const).map((prov) => (
                <Button
                  key={prov}
                  variant="outline"
                  size="sm"
                  disabled={busyId === order._id}
                  onClick={() => handleDispatch(order._id, prov)}
                >
                  <Send className="mr-1 h-3 w-3" /> {prov}
                </Button>
              ))}

              <Button variant="gold" size="sm" onClick={() => setPrintOrder(order)}>
                <Printer className="mr-1 h-3 w-3" /> Thermal Label
              </Button>

              <select
                value={order.status}
                onChange={(e) => handleStatusChange(order._id, e.target.value)}
                className="ml-auto rounded-md border border-[#E2D6BC] bg-mera-ivory px-2.5 py-1.5 text-xs font-semibold"
              >
                {['PENDING', 'CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED', 'RETURNED', 'CANCELLED'].map(
                  (s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  )
                )}
              </select>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
