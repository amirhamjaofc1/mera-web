'use client';

/**
 * @file admin/page.tsx
 * @description Executive Overview inspired by the minimal white & golden operations dashboard:
 *  - 4 dual-metric KPI cards (Orders, Gross Revenue, Net Profit, Dispatch/Returns)
 *  - Middle Row: Sales by Zone/Channel cards + Performance Overview rounded pill bar chart
 *  - Bottom Row: Top Product Sales list + Team & Moderator KPIs
 */

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Coins,
  Package,
  ShoppingBag,
  TrendingUp,
  Truck,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { formatBdt } from '@/lib/utils';

interface ProfitData {
  summary: {
    grossRevenue: number;
    netProfit: number;
    profitMarginPercent: number;
    totalOrders: number;
    deliveredOrders: number;
    returnedOrders: number;
    returnRatePercent: number;
    totalCogs: number;
    totalAdSpend: number;
    totalCourierCharges: number;
    dailySeries: Array<{ date: string; revenue: number; netProfit: number; orders: number }>;
    topPerfumes: Array<{
      productName: string;
      unitsSold: number;
      revenue: number;
      estimatedProfit: number;
    }>;
  };
}

interface ModeratorKpi {
  id: string;
  name: string;
  role: string;
  totalHandled: number;
  deliveredCount: number;
  successRatio: number;
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<ProfitData['summary'] | null>(null);
  const [mods, setMods] = useState<ModeratorKpi[]>([]);

  useEffect(() => {
    apiFetch<{ success: boolean; data: ProfitData }>('/admin/finance/profit?days=30')
      .then((res) => setData(res.data.summary))
      .catch(() => undefined);

    apiFetch<{ success: boolean; data: ModeratorKpi[] }>('/admin/moderators/kpi')
      .then((res) => setMods(res.data))
      .catch(() => undefined);
  }, []);

  if (!data) {
    return (
      <div className="rounded-2xl border border-[#ECEAE4] bg-white p-8 text-sm text-mera-slate">
        Loading Executive ERP analytics...
      </div>
    );
  }

  const maxRev = Math.max(1, ...data.dailySeries.map((d) => d.revenue));

  return (
    <div className="space-y-6">
      {/* Store Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FAF6EC] border border-mera-gold/30 text-mera-gold">
            <ShoppingBag className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-mera-obsidian">HOUSE OF MERA</h1>
            <p className="text-xs text-mera-slate">
              {data.totalOrders} orders • Last 30 days live P&amp;L
            </p>
          </div>
        </div>
        <span className="text-[11px] font-medium text-mera-slate">
          #STORE-OVERVIEW • Currency: BDT (৳)
        </span>
      </div>

      {/* [SECTION 1: 4 Dual-Metric Stat Cards] */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[#ECEAE4] bg-white p-5 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F5F4F0] text-mera-obsidian">
              <Package className="h-4 w-4" />
            </span>
            <span className="text-xs font-semibold text-mera-slate">Orders Summary</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-xl font-bold text-mera-obsidian">{data.totalOrders}</p>
              <p className="text-[11px] text-mera-slate">Total Orders</p>
            </div>
            <div>
              <p className="text-xl font-bold text-mera-obsidian">{data.deliveredOrders}</p>
              <p className="text-[11px] text-mera-slate">Delivered</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-mera-gold/40 bg-white p-5 space-y-4 shadow-sm">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-mera-gold text-white">
              <Coins className="h-4 w-4" />
            </span>
            <span className="text-xs font-semibold text-mera-obsidian">Gross Revenue</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-xl font-bold text-mera-obsidian">
                {formatBdt(data.grossRevenue)}
              </p>
              <p className="text-[11px] text-mera-slate">Total Sales</p>
            </div>
            <div>
              <p className="text-xl font-bold text-mera-gold">{data.profitMarginPercent}%</p>
              <p className="text-[11px] text-mera-slate">Net Margin</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#ECEAE4] bg-white p-5 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F5F4F0] text-mera-obsidian">
              <TrendingUp className="h-4 w-4" />
            </span>
            <span className="text-xs font-semibold text-mera-slate">True Net Profit</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-xl font-bold text-emerald-700">{formatBdt(data.netProfit)}</p>
              <p className="text-[11px] text-mera-slate">Realized</p>
            </div>
            <div>
              <p className="text-xl font-bold text-mera-obsidian">{formatBdt(data.totalAdSpend)}</p>
              <p className="text-[11px] text-mera-slate">Ad Spend</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#ECEAE4] bg-white p-5 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F5F4F0] text-mera-obsidian">
              <Truck className="h-4 w-4" />
            </span>
            <span className="text-xs font-semibold text-mera-slate">Courier &amp; Returns</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-xl font-bold text-mera-obsidian">
                {formatBdt(data.totalCourierCharges)}
              </p>
              <p className="text-[11px] text-mera-slate">Courier Cost</p>
            </div>
            <div>
              <p className="text-xl font-bold text-amber-700">{data.returnRatePercent}%</p>
              <p className="text-[11px] text-mera-slate">Return Rate</p>
            </div>
          </div>
        </div>
      </div>

      {/* [SECTION 2: Sales Breakdown + Rounded Pill Bar Chart] */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Sales by Channel / Cost Pillars */}
        <div className="rounded-2xl border border-[#ECEAE4] bg-white p-6 lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-mera-obsidian">Financial Breakdown</h2>
            <Link href="/admin/finance" className="text-xs font-medium text-mera-gold hover:underline">
              View All
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Perfume COGS', val: formatBdt(data.totalCogs), sub: 'Oil & Bottle cost' },
              { label: 'Ad Spend', val: formatBdt(data.totalAdSpend), sub: 'Meta / TikTok' },
              { label: 'Courier Fees', val: formatBdt(data.totalCourierCharges), sub: 'Delivery + Return' },
              { label: 'Net Profit', val: formatBdt(data.netProfit), sub: `${data.profitMarginPercent}% margin` },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-[#F0EDE6] bg-[#FAFAFA] p-4 space-y-1"
              >
                <p className="text-xs font-semibold text-mera-obsidian">{item.label}</p>
                <p className="text-base font-bold text-mera-obsidian">{item.val}</p>
                <p className="text-[11px] text-mera-slate">{item.sub}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Performance Overview Rounded Pill Bars */}
        <div className="rounded-2xl border border-[#ECEAE4] bg-white p-6 lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-mera-obsidian">Performance Overview</h2>
            <Link href="/admin/orders" className="text-xs font-medium text-mera-gold hover:underline">
              View All
            </Link>
          </div>

          <div className="flex items-end gap-4 h-48 pt-4 overflow-x-auto">
            {data.dailySeries.map((day) => {
              const revPct = Math.max(12, Math.round((day.revenue / maxRev) * 100));
              return (
                <div
                  key={day.date}
                  className="group relative flex flex-1 min-w-[44px] flex-col items-center gap-2 h-full justify-end"
                >
                  {/* Pill Background Track */}
                  <div className="relative flex h-36 w-9 items-end overflow-hidden rounded-xl bg-[#F4F1EA]">
                    <div
                      style={{ height: `${revPct}%` }}
                      title={`${day.date} • Revenue: ${formatBdt(day.revenue)} | Net: ${formatBdt(day.netProfit)}`}
                      className="w-full rounded-xl bg-mera-gold transition-all duration-300 group-hover:bg-mera-champagne"
                    />
                  </div>
                  <span className="text-[11px] font-medium text-mera-slate">
                    {day.date.slice(5)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* [SECTION 3: Top Product Sales + Team Members] */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#ECEAE4] bg-white p-6 lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-mera-obsidian">Top Perfume Sales</h2>
            <Link href="/admin/inventory" className="text-xs font-medium text-mera-gold hover:underline">
              View All
            </Link>
          </div>

          <div className="space-y-3">
            {data.topPerfumes.map((p, idx) => (
              <div
                key={p.productName}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#F0EDE6] bg-[#FAFAFA] px-4 py-3"
              >
                <div>
                  <p className="text-sm font-semibold text-mera-obsidian">{p.productName}</p>
                  <p className="text-[11px] text-mera-slate">
                    Est. Gross Profit: {formatBdt(p.estimatedProfit)}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="rounded-md border border-[#ECEAE4] bg-white px-2.5 py-1 text-xs font-semibold text-mera-obsidian">
                    {formatBdt(p.revenue)}
                  </span>
                  <span className="text-xs font-semibold text-mera-slate">
                    {p.unitsSold} sold
                  </span>
                  <Link
                    href="/admin/inventory"
                    className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
                      idx === 0
                        ? 'bg-mera-gold text-white'
                        : 'border border-[#ECEAE4] bg-white text-mera-obsidian hover:border-mera-gold'
                    }`}
                    aria-label={`Inspect ${p.productName}`}
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#ECEAE4] bg-white p-6 lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-mera-obsidian">Team Members</h2>
            <Link href="/admin/affiliates" className="text-xs font-medium text-mera-gold hover:underline">
              View KPIs
            </Link>
          </div>

          <div className="space-y-3">
            {mods.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between rounded-xl border border-[#F0EDE6] bg-[#FAFAFA] px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FAF6EC] text-xs font-bold text-mera-bronze border border-mera-gold/30">
                    {m.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-mera-obsidian">{m.name}</p>
                    <p className="text-[11px] text-mera-slate">{m.role}</p>
                  </div>
                </div>
                <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-emerald-700 border border-[#ECEAE4]">
                  {m.successRatio}% success
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
