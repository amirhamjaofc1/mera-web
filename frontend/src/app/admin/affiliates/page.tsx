'use client';

/**
 * @file admin/affiliates/page.tsx
 * @description Influencer / Affiliate promo codes, Moderator KPIs, AND
 * SUPER_ADMIN-Only Dynamic Moderator Access Control (edit permissions, role, active state, or add staff).
 */

import React, { useEffect, useState } from 'react';
import { ShieldCheck, UserPlus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { apiFetch } from '@/lib/api';
import { formatBdt } from '@/lib/utils';
import { UserSession } from '@/types';

const ALL_PERMS = [
  { key: 'orders', label: 'Orders & Courier' },
  { key: 'incomplete', label: 'Incomplete Leads' },
  { key: 'inventory', label: 'Inventory & POS' },
  { key: 'finance', label: 'Net Profit P&L' },
  { key: 'affiliates', label: 'Affiliates & Team' },
  { key: 'tracking', label: 'Tracking & Feeds' },
  { key: 'seo', label: 'SEO & GEO' },
] as const;

interface Affiliate {
  _id: string;
  code: string;
  influencerName?: string;
  platform?: string;
  discountValue: number;
  commissionRatePercent: number;
  usageCount: number;
  totalRevenueGenerated: number;
  commissionOwed: number;
}

interface ModeratorKpi {
  id: string;
  name: string;
  role: string;
  totalHandled: number;
  deliveredCount: number;
  successRatio: number;
  revenueHandled: number;
}

interface StaffMember {
  _id: string;
  name: string;
  email: string;
  role: 'SUPER_ADMIN' | 'MODERATOR' | 'ACCOUNTANT' | 'WAREHOUSE';
  permissions: string[];
  isActive: boolean;
}

export default function AdminAffiliatesPage() {
  const [currentUser, setCurrentUser] = useState<UserSession | null>(null);
  const [affiliates, setAffiliates] = useState<Affiliate[]>([]);
  const [mods, setMods] = useState<ModeratorKpi[]>([]);
  const [staffList, setStaffList] = useState<StaffMember[]>([]);
  const [statusMsg, setStatusMsg] = useState('');

  const [form, setForm] = useState({
    code: '',
    influencerName: '',
    platform: 'TIKTOK',
    discountValue: '10',
    commissionRatePercent: '10',
  });

  const [newStaff, setNewStaff] = useState({
    name: '',
    email: '',
    password: '',
    role: 'MODERATOR' as 'MODERATOR' | 'ACCOUNTANT' | 'WAREHOUSE',
  });

  const load = () => {
    apiFetch<{ success: boolean; user: UserSession }>('/auth/me')
      .then((res) => {
        setCurrentUser(res.user);
        if (res.user.role === 'SUPER_ADMIN') {
          apiFetch<{ success: boolean; data: StaffMember[] }>('/admin/staff')
            .then((s) => setStaffList(s.data))
            .catch(() => undefined);
        }
      })
      .catch(() => undefined);

    apiFetch<{ success: boolean; data: Affiliate[] }>('/admin/affiliates')
      .then((res) => setAffiliates(res.data))
      .catch(() => undefined);
    apiFetch<{ success: boolean; data: ModeratorKpi[] }>('/admin/moderators/kpi')
      .then((res) => setMods(res.data))
      .catch(() => undefined);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/admin/affiliates', {
      method: 'POST',
      body: JSON.stringify({
        code: form.code,
        influencerName: form.influencerName,
        platform: form.platform,
        discountValue: Number(form.discountValue),
        commissionRatePercent: Number(form.commissionRatePercent),
      }),
    });
    setForm({ code: '', influencerName: '', platform: 'TIKTOK', discountValue: '10', commissionRatePercent: '10' });
    load();
  };

  const toggleStaffPermission = async (staff: StaffMember, permKey: string) => {
    const nextPerms = staff.permissions.includes(permKey)
      ? staff.permissions.filter((p) => p !== permKey)
      : [...staff.permissions, permKey];

    await apiFetch(`/admin/staff/${staff._id}/permissions`, {
      method: 'PATCH',
      body: JSON.stringify({ permissions: nextPerms }),
    });
    setStatusMsg(`Updated ${staff.name}'s access permissions.`);
    load();
  };

  const toggleStaffActive = async (staff: StaffMember) => {
    await apiFetch(`/admin/staff/${staff._id}/permissions`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive: !staff.isActive }),
    });
    setStatusMsg(`${staff.name} is now ${!staff.isActive ? 'Active' : 'Disabled'}.`);
    load();
  };

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/admin/staff', {
      method: 'POST',
      body: JSON.stringify({
        ...newStaff,
        permissions: ['orders', 'incomplete'],
      }),
    });
    setNewStaff({ name: '', email: '', password: '', role: 'MODERATOR' });
    setStatusMsg('New staff member created!');
    load();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-mera-obsidian">
          Affiliates, Team KPIs &amp; Moderator Access
        </h1>
        <p className="text-xs text-mera-slate">
          Manage creator promo codes and (for Main Admin) control dynamic Moderator permissions.
        </p>
      </div>

      {statusMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          {statusMsg}
        </div>
      )}

      {/* [SECTION: SUPER_ADMIN ONLY — Dynamic Moderator Access Control] */}
      {currentUser?.role === 'SUPER_ADMIN' && (
        <div className="rounded-2xl border border-mera-gold/50 bg-white p-6 space-y-5 shadow-sm">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-mera-gold" />
            <h2 className="text-base font-bold text-mera-obsidian">
              Moderator &amp; Staff Access Control (Main Admin Only)
            </h2>
          </div>

          <form onSubmit={handleCreateStaff} className="grid grid-cols-1 gap-2.5 sm:grid-cols-5">
            <Input
              required
              placeholder="Staff Name"
              value={newStaff.name}
              onChange={(e) => setNewStaff({ ...newStaff, name: e.target.value })}
            />
            <Input
              required
              type="email"
              placeholder="Email"
              value={newStaff.email}
              onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })}
            />
            <Input
              required
              type="password"
              placeholder="Password (8+ chars)"
              value={newStaff.password}
              onChange={(e) => setNewStaff({ ...newStaff, password: e.target.value })}
            />
            <select
              value={newStaff.role}
              onChange={(e) =>
                setNewStaff({
                  ...newStaff,
                  role: e.target.value as 'MODERATOR' | 'ACCOUNTANT' | 'WAREHOUSE',
                })
              }
              className="h-11 rounded-md border border-[#E2D6BC] bg-white px-3 text-xs font-semibold"
            >
              <option value="MODERATOR">MODERATOR</option>
              <option value="ACCOUNTANT">ACCOUNTANT</option>
              <option value="WAREHOUSE">WAREHOUSE</option>
            </select>
            <Button type="submit" variant="gold">
              <UserPlus className="mr-1.5 h-4 w-4" /> Add Staff
            </Button>
          </form>

          <div className="space-y-3">
            {staffList
              .filter((s) => s.role !== 'SUPER_ADMIN')
              .map((staff) => (
                <div
                  key={staff._id}
                  className="rounded-xl border border-[#ECEAE4] bg-[#FAFAFA] p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-mera-obsidian">{staff.name}</p>
                      <p className="text-xs text-mera-slate">
                        {staff.email} • <strong>{staff.role}</strong>
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={staff.isActive ? 'success' : 'danger'}>
                        {staff.isActive ? 'Active' : 'Disabled'}
                      </Badge>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => toggleStaffActive(staff)}
                      >
                        {staff.isActive ? 'Disable Access' : 'Enable Access'}
                      </Button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {ALL_PERMS.map((perm) => {
                      const checked = staff.permissions.includes(perm.key);
                      return (
                        <button
                          key={perm.key}
                          type="button"
                          onClick={() => toggleStaffPermission(staff, perm.key)}
                          className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                            checked
                              ? 'border-mera-gold bg-[#FAF6EC] text-mera-bronze'
                              : 'border-[#ECEAE4] bg-white text-mera-slate opacity-65'
                          }`}
                        >
                          {checked ? '✓ ' : '+ '}
                          {perm.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* [SECTION: Influencer / Promo Codes] */}
      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-[#ECEAE4] bg-white p-6 grid grid-cols-1 gap-3 sm:grid-cols-5"
      >
        <Input
          placeholder="CODE (e.g. NUSRAT10)"
          required
          value={form.code}
          onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
        />
        <Input
          placeholder="Creator Name"
          required
          value={form.influencerName}
          onChange={(e) => setForm({ ...form, influencerName: e.target.value })}
        />
        <Input
          type="number"
          placeholder="Discount %"
          value={form.discountValue}
          onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
        />
        <Input
          type="number"
          placeholder="Commission %"
          value={form.commissionRatePercent}
          onChange={(e) => setForm({ ...form, commissionRatePercent: e.target.value })}
        />
        <Button type="submit" variant="gold">
          Create Code
        </Button>
      </form>

      <div className="rounded-2xl border border-[#ECEAE4] bg-white p-6 space-y-3">
        <h2 className="text-base font-bold">Creator Revenue &amp; Commissions</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#ECEAE4] text-mera-slate uppercase">
                <th className="py-2">Code</th>
                <th className="py-2">Creator</th>
                <th className="py-2">Uses</th>
                <th className="py-2">Revenue</th>
                <th className="py-2">Commission Owed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F1EC]">
              {affiliates.map((a) => (
                <tr key={a._id}>
                  <td className="py-2.5 font-bold">{a.code}</td>
                  <td className="py-2.5">{a.influencerName || 'Promo Coupon'}</td>
                  <td className="py-2.5">{a.usageCount}</td>
                  <td className="py-2.5">{formatBdt(a.totalRevenueGenerated)}</td>
                  <td className="py-2.5 font-bold text-mera-champagne">
                    {formatBdt(a.commissionOwed)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-2xl border border-[#ECEAE4] bg-white p-6 space-y-3">
        <h2 className="text-base font-bold">Moderator Delivery Success Ratio</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {mods.map((m) => (
            <div key={m.id} className="rounded-xl bg-[#FAFAFA] border border-[#ECEAE4] p-4 text-xs space-y-1">
              <p className="text-sm font-bold">{m.name}</p>
              <p className="text-mera-slate">
                Orders Handled: <strong>{m.totalHandled}</strong> • Success Ratio:{' '}
                <strong className="text-emerald-700">{m.successRatio}%</strong>
              </p>
              <p>Revenue Managed: {formatBdt(m.revenueHandled)}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
