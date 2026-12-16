'use client';

/**
 * @file admin/login/page.tsx
 * @description RBAC Staff & Super Admin Login portal.
 */

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock } from 'lucide-react';
import { HouseOfMeraLogo } from '@/components/brand/HouseOfMeraLogo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { apiFetch } from '@/lib/api';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('admin@houseofmera.com');
  const [password, setPassword] = useState('MeraAdmin@2026');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      router.replace('/admin');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-12">
      <form
        onSubmit={handleLogin}
        className="w-full rounded-3xl border border-[#E8DEC8] bg-mera-ivory p-8 shadow-sm space-y-5"
      >
        <div className="text-center">
          <HouseOfMeraLogo size="md" />
          <h1 className="mt-4 font-serif text-2xl font-bold text-mera-obsidian">
            Executive ERP Sign In
          </h1>
          <p className="text-xs text-mera-slate">
            Demo Super Admin pre-filled for local verification.
          </p>
        </div>

        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-mera-slate">
            Staff Email
          </label>
          <Input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1.5"
          />
        </div>

        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-mera-slate">
            Password
          </label>
          <Input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1.5"
          />
        </div>

        {error && <p className="rounded-lg bg-red-50 p-3 text-xs text-red-700">{error}</p>}

        <Button type="submit" variant="gold" size="lg" className="w-full" disabled={loading}>
          <Lock className="mr-2 h-4 w-4" />
          {loading ? 'Authenticating...' : 'Access Super-Dashboard'}
        </Button>
      </form>
    </div>
  );
}
