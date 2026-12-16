'use client';

/**
 * @file admin/finance/page.tsx
 * @description Real-Life Bangladesh Perfume Business P&L & Cashflow Engine:
 *  - Lookback Period Switcher (7d / 30d / 90d)
 *  - BD Cashflow KPIs: COD Pending with Courier, RTO Return Loss, AOV, Cost Per Order (CPO), ROAS
 *  - USD-to-BDT Ad Spend Calculator (Dollar Rate + 15% BD Card/Agency VAT toggle)
 *  - Full Ledger of Ad Spend & Operational Expenses with Delete support
 */

import React, { useCallback, useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { apiFetch } from '@/lib/api';
import { formatBdt } from '@/lib/utils';

interface ProfitSummary {
  grossRevenue: number;
  totalCogs: number;
  totalPackaging: number;
  totalCourierCharges: number;
  totalAdSpend: number;
  totalOperationalExpenses: number;
  netProfit: number;
  profitMarginPercent: number;
  codPendingWithCourier: number;
  rtoLossBdt: number;
  averageOrderValue: number;
  costPerOrder: number;
  roas: number;
}

interface ExpenseEntry {
  _id: string;
  category: string;
  description: string;
  amount: number;
  date: string;
}

interface AdSpendEntry {
  _id: string;
  platform: string;
  campaignName: string;
  amount: number;
  date: string;
}

export default function AdminFinancePage() {
  const [days, setDays] = useState(30);
  const [summary, setSummary] = useState<ProfitSummary | null>(null);
  const [expenses, setExpenses] = useState<ExpenseEntry[]>([]);
  const [adSpends, setAdSpends] = useState<AdSpendEntry[]>([]);

  // Ad Spend Form with BD USD-to-BDT & 15% VAT Calculator
  const [adForm, setAdForm] = useState({
    platform: 'META',
    campaignName: '',
    currencyMode: 'USD' as 'USD' | 'BDT',
    usdAmount: '',
    dollarRate: '125',
    includeVat15: true,
    bdtAmount: '',
  });

  const [expForm, setExpForm] = useState({ category: 'PACKAGING', description: '', amount: '' });

  const load = useCallback(() => {
    apiFetch<{
      success: boolean;
      data: {
        summary: ProfitSummary;
        recentExpenses: ExpenseEntry[];
        recentAdSpend: AdSpendEntry[];
      };
    }>(`/admin/finance/profit?days=${days}`)
      .then((res) => {
        setSummary(res.data.summary);
        setExpenses(res.data.recentExpenses || []);
        setAdSpends(res.data.recentAdSpend || []);
      })
      .catch(() => undefined);
  }, [days]);

  useEffect(() => {
    load();
  }, [load]);

  const computedAdBdt =
    adForm.currencyMode === 'USD'
      ? Math.round(
          (Number(adForm.usdAmount) || 0) *
            (Number(adForm.dollarRate) || 125) *
            (adForm.includeVat15 ? 1.15 : 1)
        )
      : Number(adForm.bdtAmount) || 0;

  const submitAd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (computedAdBdt <= 0) return;
    await apiFetch('/admin/finance/ad-spend', {
      method: 'POST',
      body: JSON.stringify({
        platform: adForm.platform,
        campaignName: adForm.campaignName,
        amount: computedAdBdt,
        notes:
          adForm.currencyMode === 'USD'
            ? `$${adForm.usdAmount} @ ৳${adForm.dollarRate}${adForm.includeVat15 ? ' +15% VAT' : ''}`
            : undefined,
      }),
    });
    setAdForm((p) => ({ ...p, campaignName: '', usdAmount: '', bdtAmount: '' }));
    load();
  };

  const submitExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/admin/finance/expenses', {
      method: 'POST',
      body: JSON.stringify({ ...expForm, amount: Number(expForm.amount) }),
    });
    setExpForm({ category: 'PACKAGING', description: '', amount: '' });
    load();
  };

  const handleDeleteAd = async (id: string) => {
    await apiFetch(`/admin/finance/ad-spend/${id}`, { method: 'DELETE' });
    load();
  };

  const handleDeleteExpense = async (id: string) => {
    await apiFetch(`/admin/finance/expenses/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-mera-obsidian">
            Net Profit, Cashflow &amp; BD Business P&amp;L
          </h1>
          <p className="text-xs text-mera-slate">
            Tracks Courier COD Pending, RTO Return Loss, USD Ad Spend (+15% VAT), COGS &amp; Net Margin.
          </p>
        </div>

        <div className="flex gap-2">
          {[7, 30, 90].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDays(d)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                days === d
                  ? 'bg-mera-gold text-white'
                  : 'border border-[#ECEAE4] bg-white text-mera-slate hover:text-mera-obsidian'
              }`}
            >
              {d} Days
            </button>
          ))}
        </div>
      </div>

      {/* [SECTION: Core P&L Summary] */}
      {summary && (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {[
              ['Gross Revenue', formatBdt(summary.grossRevenue)],
              ['Perfume COGS', formatBdt(summary.totalCogs)],
              ['Packaging', formatBdt(summary.totalPackaging)],
              ['Courier Fees', formatBdt(summary.totalCourierCharges)],
              ['Ad Spend', formatBdt(summary.totalAdSpend)],
              ['True Net Profit', formatBdt(summary.netProfit)],
            ].map(([label, val]) => (
              <div key={String(label)} className="rounded-xl border border-[#ECEAE4] bg-white p-4">
                <p className="text-[11px] uppercase text-mera-slate">{label}</p>
                <p className="mt-1 text-xl font-bold text-mera-obsidian">{val}</p>
              </div>
            ))}
          </div>

          {/* [SECTION: Bangladesh E-Commerce Operational Reality Metrics] */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-xl border border-mera-gold/40 bg-[#FAF6EC] p-4">
              <p className="text-[11px] font-semibold uppercase text-mera-bronze">
                COD Pending w/ Courier
              </p>
              <p className="mt-1 text-lg font-bold text-mera-obsidian">
                {formatBdt(summary.codPendingWithCourier)}
              </p>
              <p className="text-[11px] text-mera-slate">In transit / awaiting payout</p>
            </div>
            <div className="rounded-xl border border-red-200 bg-red-50/60 p-4">
              <p className="text-[11px] font-semibold uppercase text-red-700">RTO Return Loss</p>
              <p className="mt-1 text-lg font-bold text-red-800">{formatBdt(summary.rtoLossBdt)}</p>
              <p className="text-[11px] text-red-700/80">Courier + wasted boxes</p>
            </div>
            <div className="rounded-xl border border-[#ECEAE4] bg-white p-4">
              <p className="text-[11px] uppercase text-mera-slate">Avg Order Value (AOV)</p>
              <p className="mt-1 text-lg font-bold text-mera-obsidian">
                {formatBdt(summary.averageOrderValue)}
              </p>
              <p className="text-[11px] text-mera-slate">Per non-returned order</p>
            </div>
            <div className="rounded-xl border border-[#ECEAE4] bg-white p-4">
              <p className="text-[11px] uppercase text-mera-slate">Cost Per Order (CPO)</p>
              <p className="mt-1 text-lg font-bold text-mera-obsidian">
                {formatBdt(summary.costPerOrder)}
              </p>
              <p className="text-[11px] text-mera-slate">Ad spend ÷ orders</p>
            </div>
            <div className="rounded-xl border border-[#ECEAE4] bg-white p-4">
              <p className="text-[11px] uppercase text-mera-slate">Blended ROAS</p>
              <p className="mt-1 text-lg font-bold text-emerald-700">{summary.roas}x</p>
              <p className="text-[11px] text-mera-slate">Margin: {summary.profitMarginPercent}%</p>
            </div>
          </div>
        </>
      )}

      {/* [SECTION: USD-to-BDT Ad Spend Calculator + BD Expense Form] */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <form
          onSubmit={submitAd}
          className="rounded-2xl border border-[#ECEAE4] bg-white p-6 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-mera-obsidian">
              Record Ad Spend (USD / BDT)
            </h2>
            <div className="flex gap-1 rounded-lg bg-[#F5F4F0] p-1 text-xs">
              {(['USD', 'BDT'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setAdForm({ ...adForm, currencyMode: m })}
                  className={`rounded-md px-2.5 py-1 font-semibold ${
                    adForm.currencyMode === m ? 'bg-white text-mera-obsidian shadow-sm' : 'text-mera-slate'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <select
            value={adForm.platform}
            onChange={(e) => setAdForm({ ...adForm, platform: e.target.value })}
            className="h-11 w-full rounded-md border border-[#E2D6BC] bg-white px-3 text-sm"
          >
            <option value="META">Meta Ads (Facebook/Instagram)</option>
            <option value="TIKTOK">TikTok Ads</option>
            <option value="GOOGLE">Google Ads</option>
            <option value="INFLUENCER_FEE">Influencer Boosting Fee</option>
          </select>

          <Input
            placeholder="Campaign Name"
            required
            value={adForm.campaignName}
            onChange={(e) => setAdForm({ ...adForm, campaignName: e.target.value })}
          />

          {adForm.currencyMode === 'USD' ? (
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <Input
                  type="number"
                  step="0.01"
                  placeholder="Spend in USD ($)"
                  required
                  value={adForm.usdAmount}
                  onChange={(e) => setAdForm({ ...adForm, usdAmount: e.target.value })}
                />
                <Input
                  type="number"
                  placeholder="BDT Rate (e.g. 125)"
                  value={adForm.dollarRate}
                  onChange={(e) => setAdForm({ ...adForm, dollarRate: e.target.value })}
                />
              </div>
              <label className="flex items-center gap-2 text-xs text-mera-slate">
                <input
                  type="checkbox"
                  checked={adForm.includeVat15}
                  onChange={(e) => setAdForm({ ...adForm, includeVat15: e.target.checked })}
                />
                Include 15% BD Bank/VAT on Foreign Ad Spend (Total: <strong>{formatBdt(computedAdBdt)}</strong>)
              </label>
            </div>
          ) : (
            <Input
              type="number"
              placeholder="Amount in BDT (৳)"
              required
              value={adForm.bdtAmount}
              onChange={(e) => setAdForm({ ...adForm, bdtAmount: e.target.value })}
            />
          )}

          <Button type="submit" variant="gold" className="w-full">
            Save Ad Spend ({formatBdt(computedAdBdt)})
          </Button>
        </form>

        <form
          onSubmit={submitExpense}
          className="rounded-2xl border border-[#ECEAE4] bg-white p-6 space-y-3"
        >
          <h2 className="text-base font-bold text-mera-obsidian">Record Operational Expense (BDT)</h2>
          <select
            value={expForm.category}
            onChange={(e) => setExpForm({ ...expForm, category: e.target.value })}
            className="h-11 w-full rounded-md border border-[#E2D6BC] bg-white px-3 text-sm"
          >
            <option value="PACKAGING">Luxury Boxes, Bottles &amp; Stickers</option>
            <option value="RENT">Showroom / Office Rent</option>
            <option value="SALARY">Moderator &amp; Team Salaries</option>
            <option value="UTILITIES">Electricity / Internet / Studio</option>
            <option value="MARKETING_CREATIVE">Video Shoot / Creative Production</option>
            <option value="MISC">Courier COD Fee / Miscellaneous</option>
          </select>
          <Input
            placeholder="Expense Description"
            required
            value={expForm.description}
            onChange={(e) => setExpForm({ ...expForm, description: e.target.value })}
          />
          <Input
            type="number"
            placeholder="Amount (BDT)"
            required
            value={expForm.amount}
            onChange={(e) => setExpForm({ ...expForm, amount: e.target.value })}
          />
          <Button type="submit" variant="gold" className="w-full">
            Save Expense
          </Button>
        </form>
      </div>

      {/* [SECTION: Recent Ad Spend & Expenses Ledger] */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-[#ECEAE4] bg-white p-6 space-y-3">
          <h3 className="text-sm font-bold text-mera-obsidian">Recent Ad Spend Entries</h3>
          <div className="space-y-2 text-xs">
            {adSpends.map((a) => (
              <div
                key={a._id}
                className="flex items-center justify-between rounded-lg bg-[#FAFAFA] px-3 py-2 border border-[#F0EDE6]"
              >
                <div>
                  <p className="font-semibold">{a.campaignName}</p>
                  <p className="text-[11px] text-mera-slate">{a.platform}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold">{formatBdt(a.amount)}</span>
                  <button
                    type="button"
                    onClick={() => handleDeleteAd(a._id)}
                    className="text-mera-slate hover:text-red-600"
                    aria-label="Delete Ad Spend"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#ECEAE4] bg-white p-6 space-y-3">
          <h3 className="text-sm font-bold text-mera-obsidian">Recent Operational Expenses</h3>
          <div className="space-y-2 text-xs">
            {expenses.map((ex) => (
              <div
                key={ex._id}
                className="flex items-center justify-between rounded-lg bg-[#FAFAFA] px-3 py-2 border border-[#F0EDE6]"
              >
                <div>
                  <p className="font-semibold">{ex.description}</p>
                  <p className="text-[11px] text-mera-slate">{ex.category}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold">{formatBdt(ex.amount)}</span>
                  <button
                    type="button"
                    onClick={() => handleDeleteExpense(ex._id)}
                    className="text-mera-slate hover:text-red-600"
                    aria-label="Delete Expense"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
