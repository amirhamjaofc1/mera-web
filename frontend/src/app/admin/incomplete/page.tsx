'use client';

/**
 * @file admin/incomplete/page.tsx
 * @description Incomplete Order / Abandoned Checkout Recovery dashboard.
 * Enables moderators to call leads and convert them into confirmed orders with 1 click.
 */

import React, { useEffect, useState } from 'react';
import { PhoneCall, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { apiFetch } from '@/lib/api';
import { formatBdt } from '@/lib/utils';

interface Lead {
  _id: string;
  name?: string;
  phone: string;
  address?: string;
  cityZone: string;
  estimatedTotal: number;
  status: string;
  cartSnapshot: Array<{ productName: string; sizeLabel: string; quantity: number }>;
  lastTypedAt: string;
}

export default function AdminIncompleteOrdersPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [msg, setMsg] = useState('');

  const load = () => {
    apiFetch<{ success: boolean; data: Lead[] }>('/admin/incomplete-orders')
      .then((res) => setLeads(res.data))
      .catch(() => undefined);
  };

  useEffect(() => {
    load();
  }, []);

  const handleConvert = async (id: string) => {
    try {
      await apiFetch(`/admin/incomplete-orders/${id}/convert`, { method: 'POST' });
      setMsg('Lead converted into a confirmed order!');
      load();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Conversion failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-mera-obsidian">
          Incomplete Order Recovery
        </h1>
        <p className="text-xs text-mera-slate">
          Real-time debounced leads captured from Express Checkout before submission.
        </p>
      </div>

      {msg && <p className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800">{msg}</p>}

      <div className="space-y-4">
        {leads.map((lead) => (
          <div
            key={lead._id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E8DEC8] bg-white p-5"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-serif text-lg font-bold">
                  {lead.name || 'Unnamed Visitor'}
                </span>
                <Badge variant="warning">{lead.status}</Badge>
              </div>
              <p className="flex items-center gap-1.5 text-xs font-semibold text-mera-obsidian">
                <PhoneCall className="h-3.5 w-3.5 text-mera-gold" /> {lead.phone} •{' '}
                {lead.address || lead.cityZone}
              </p>
              <p className="text-xs text-mera-slate">
                Items:{' '}
                {lead.cartSnapshot
                  .map((c) => `${c.productName} (${c.sizeLabel}) ×${c.quantity}`)
                  .join(', ') || 'Draft cart'}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="font-bold text-base">{formatBdt(lead.estimatedTotal)}</span>
              <Button variant="gold" size="sm" onClick={() => handleConvert(lead._id)}>
                <Sparkles className="mr-1.5 h-3.5 w-3.5" /> 1-Click Convert
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
