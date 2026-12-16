'use client';

/**
 * @file admin/layout.tsx
 * @description Minimal Golden & White RBAC-protected Admin ERP Shell with dynamic
 * per-user permission filtering (controlled exclusively by SUPER_ADMIN).
 */

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BarChart3,
  Calendar,
  ChevronRight,
  ExternalLink,
  Globe,
  LogOut,
  Package,
  Radio,
  Search,
  ShieldAlert,
  ShoppingCart,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import { HouseOfMeraLogo } from '@/components/brand/HouseOfMeraLogo';
import { apiFetch } from '@/lib/api';
import { UserSession } from '@/types';

const MENU_NAV = [
  { href: '/admin', label: 'Dashboard', icon: BarChart3, perm: null },
  { href: '/admin/orders', label: 'Orders & Courier', icon: ShoppingCart, perm: 'orders' },
  { href: '/admin/incomplete', label: 'Incomplete Leads', icon: UserCheck, perm: 'incomplete' },
  { href: '/admin/inventory', label: 'Inventory & POS', icon: Package, perm: 'inventory' },
  { href: '/admin/finance', label: 'Net Profit & P&L', icon: TrendingUp, perm: 'finance' },
  { href: '/admin/affiliates', label: 'Affiliates & Team', icon: Users, perm: 'affiliates' },
];

const OPS_NAV = [
  { href: '/admin/tracking', label: 'Tracking & Feeds', icon: Radio, perm: 'tracking' },
  { href: '/admin/seo-geo', label: 'SEO & GEO Monitor', icon: Globe, perm: 'seo' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<UserSession | null>(null);
  const [checking, setChecking] = useState(true);
  const [navFilter, setNavFilter] = useState('');

  const isLoginPage = pathname === '/admin/login';

  useEffect(() => {
    if (isLoginPage) {
      setChecking(false);
      return;
    }
    apiFetch<{ success: boolean; user: UserSession }>('/auth/me')
      .then((res) => {
        if (res.user.role === 'CUSTOMER') {
          router.replace('/admin/login');
        } else {
          setUser(res.user);
        }
      })
      .catch(() => {
        router.replace('/admin/login');
      })
      .finally(() => setChecking(false));
  }, [isLoginPage, router]);

  if (isLoginPage) return <>{children}</>;

  if (checking) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#FAFAFA] text-sm text-mera-slate">
        Verifying HOUSE OF MERA ERP session...
      </div>
    );
  }

  if (!user) return null;

  const isSuperAdmin = user.role === 'SUPER_ADMIN';
  const perms = user.permissions || [];
  const hasPerm = (perm: string | null) => isSuperAdmin || !perm || perms.includes(perm);

  const currentNavItem = [...MENU_NAV, ...OPS_NAV].find((n) => n.href === pathname);
  const routeAllowed = hasPerm(currentNavItem?.perm ?? null);

  const handleLogout = async () => {
    await apiFetch('/auth/logout', { method: 'POST' }).catch(() => undefined);
    router.replace('/admin/login');
  };

  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const activeLabel = currentNavItem?.label || 'Overview';

  const filterFn = (item: { label: string; perm: string | null }) =>
    hasPerm(item.perm) &&
    (!navFilter.trim() || item.label.toLowerCase().includes(navFilter.toLowerCase()));

  return (
    <div className="min-h-screen bg-[#F7F7F5] text-mera-obsidian">
      <div className="mx-auto flex max-w-[1440px] flex-col lg:flex-row">
        {/* [SECTION: Clean White Left Sidebar] */}
        <aside className="w-full shrink-0 border-b border-[#ECEAE4] bg-white p-5 lg:min-h-screen lg:w-64 lg:border-b-0 lg:border-r no-print flex flex-col justify-between">
          <div className="space-y-6">
            <div className="flex items-center justify-between px-1">
              <Link href="/admin" className="flex items-center gap-2.5">
                <HouseOfMeraLogo size="sm" showText={false} />
                <div className="leading-tight">
                  <p className="text-sm font-bold tracking-tight text-mera-obsidian">
                    HOUSE OF MERA
                  </p>
                  <p className="text-[10px] font-medium uppercase tracking-widest text-mera-gold">
                    ERP Workspace
                  </p>
                </div>
              </Link>
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-mera-slate" />
              <input
                type="text"
                value={navFilter}
                onChange={(e) => setNavFilter(e.target.value)}
                placeholder="Search menu..."
                className="h-9 w-full rounded-lg border border-[#ECEAE4] bg-[#FAFAFA] pl-8 pr-3 text-xs text-mera-obsidian placeholder:text-mera-slate/70 focus:border-mera-gold focus:bg-white focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <p className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-mera-slate/70">
                Menu
              </p>
              {MENU_NAV.filter(filterFn).map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition ${
                      active
                        ? 'bg-[#FAF6EC] text-mera-bronze font-semibold border border-mera-gold/30'
                        : 'text-mera-slate hover:bg-[#FAFAFA] hover:text-mera-obsidian'
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${active ? 'text-mera-gold' : 'text-mera-slate/80'}`} />
                    {item.label}
                  </Link>
                );
              })}
            </div>

            {OPS_NAV.some(filterFn) && (
              <div className="space-y-1">
                <p className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-mera-slate/70">
                  Growth &amp; Feeds
                </p>
                {OPS_NAV.filter(filterFn).map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition ${
                        active
                          ? 'bg-[#FAF6EC] text-mera-bronze font-semibold border border-mera-gold/30'
                          : 'text-mera-slate hover:bg-[#FAFAFA] hover:text-mera-obsidian'
                      }`}
                    >
                      <Icon className={`h-4 w-4 ${active ? 'text-mera-gold' : 'text-mera-slate/80'}`} />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-8 space-y-1 border-t border-[#ECEAE4] pt-4">
            <p className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-mera-slate/70">
              Others
            </p>
            <Link
              href="/"
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-mera-slate hover:bg-[#FAFAFA] hover:text-mera-obsidian"
            >
              <ExternalLink className="h-4 w-4" /> View Storefront
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" /> Logout
            </button>
          </div>
        </aside>

        {/* [SECTION: Main Content Area + Top Bar] */}
        <div className="flex-1 min-w-0">
          <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#ECEAE4] bg-white px-6 py-3.5 no-print">
            <div className="flex items-center gap-1.5 text-xs text-mera-slate">
              <span>Home</span>
              <ChevronRight className="h-3.5 w-3.5" />
              <span>ERP</span>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="font-semibold text-mera-obsidian">{activeLabel}</span>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-2 rounded-lg border border-[#ECEAE4] bg-[#FAFAFA] px-3 py-1.5 text-xs text-mera-slate sm:inline-flex">
                <Calendar className="h-3.5 w-3.5 text-mera-gold" />
                {todayLabel}
              </div>

              <div className="flex items-center gap-2.5 rounded-lg border border-[#ECEAE4] bg-white px-3 py-1.5">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FAF6EC] text-xs font-bold text-mera-bronze border border-mera-gold/40">
                  {user.name.charAt(0)}
                </div>
                <div className="leading-tight">
                  <p className="text-xs font-semibold text-mera-obsidian">{user.name}</p>
                  <p className="text-[10px] font-medium text-mera-gold">{user.role}</p>
                </div>
              </div>
            </div>
          </header>

          <div className="p-6 lg:p-8">
            {routeAllowed ? (
              children
            ) : (
              <div className="mx-auto max-w-lg rounded-2xl border border-red-200 bg-white p-8 text-center space-y-3">
                <ShieldAlert className="mx-auto h-10 w-10 text-red-600" />
                <h2 className="text-lg font-bold text-mera-obsidian">Access Restricted</h2>
                <p className="text-xs text-mera-slate">
                  You do not have permission to access this module. Contact the Main Super Admin
                  to grant access.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
