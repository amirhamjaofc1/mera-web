'use client';

/**
 * @file admin/tracking/page.tsx
 * @description Omnichannel Tracking Hub (Meta Pixel + CAPI, TikTok Events API, GA4, GTM,
 * SMS/WhatsApp retention webhooks) & Auto-Synced XML/JSON Catalog Feed URLs.
 */

import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { API_BASE, apiFetch } from '@/lib/api';

export default function AdminTrackingHubPage() {
  const [form, setForm] = useState({
    metaPixelId: '',
    metaCapiToken: '',
    tiktokPixelId: '',
    tiktokAccessToken: '',
    ga4MeasurementId: '',
    gtmContainerId: '',
    smsWebhookUrl: '',
    whatsappWebhookUrl: '',
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    apiFetch<{ success: boolean; data: typeof form }>('/admin/tracking-config')
      .then((res) => setForm((prev) => ({ ...prev, ...res.data })))
      .catch(() => undefined);
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(false);
    await apiFetch('/admin/tracking-config', {
      method: 'PUT',
      body: JSON.stringify(form),
    });
    setSaved(true);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold text-mera-obsidian">
          Omnichannel Tracking &amp; Catalog Feeds
        </h1>
        <p className="text-xs text-mera-slate">
          Plug-and-play Meta CAPI, TikTok Events API, GA4, GTM, and live product feeds.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-[#E8DEC8] bg-white p-6 space-y-4"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold">Meta Pixel ID</label>
            <Input
              value={form.metaPixelId}
              onChange={(e) => setForm({ ...form, metaPixelId: e.target.value })}
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-semibold">Meta CAPI Access Token</label>
            <Input
              value={form.metaCapiToken}
              onChange={(e) => setForm({ ...form, metaCapiToken: e.target.value })}
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-semibold">TikTok Pixel ID</label>
            <Input
              value={form.tiktokPixelId}
              onChange={(e) => setForm({ ...form, tiktokPixelId: e.target.value })}
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-semibold">Google Analytics 4 (GA4)</label>
            <Input
              value={form.ga4MeasurementId}
              onChange={(e) => setForm({ ...form, ga4MeasurementId: e.target.value })}
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-semibold">SMS Webhook URL</label>
            <Input
              value={form.smsWebhookUrl}
              onChange={(e) => setForm({ ...form, smsWebhookUrl: e.target.value })}
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-semibold">WhatsApp Webhook URL</label>
            <Input
              value={form.whatsappWebhookUrl}
              onChange={(e) => setForm({ ...form, whatsappWebhookUrl: e.target.value })}
              className="mt-1"
            />
          </div>
        </div>
        <Button type="submit" variant="gold">
          Save Tracking Configuration
        </Button>
        {saved && <p className="text-xs text-emerald-700 font-semibold">Configuration saved!</p>}
      </form>

      <div className="rounded-2xl border border-[#E8DEC8] bg-mera-ivory p-6 space-y-2 text-xs">
        <h2 className="font-serif text-xl font-bold">Auto-Synced Catalog Feed Endpoints</h2>
        <p>
          <strong>Meta / Instagram Catalog XML:</strong>{' '}
          <code>{API_BASE}/feeds/meta.xml</code>
        </p>
        <p>
          <strong>Google Merchant Center XML:</strong>{' '}
          <code>{API_BASE}/feeds/google-merchant.xml</code>
        </p>
        <p>
          <strong>TikTok Shop JSON Feed:</strong>{' '}
          <code>{API_BASE}/feeds/tiktok.json</code>
        </p>
      </div>
    </div>
  );
}
