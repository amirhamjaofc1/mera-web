/**
 * @file capi.service.ts
 * @description Server-side Conversion API (Meta CAPI & TikTok Events API) dispatcher.
 * Sends hashed PII & purchase value in BDT directly from the backend for ad attribution accuracy.
 */

import crypto from 'crypto';
import { TrackingConfigModel } from '../models/TrackingConfig.model';
import { env } from '../config/env';

function sha256(value: string): string {
  return crypto.createHash('sha256').update(value.trim().toLowerCase()).digest('hex');
}

/**
 * Fires server-side Purchase / InitiateCheckout events to Meta CAPI & TikTok Events API.
 */
export async function sendServerConversionEvent(params: {
  eventName: 'Purchase' | 'InitiateCheckout';
  orderNumber: string;
  valueBdt: number;
  phone: string;
  email?: string;
  clientIp?: string;
  userAgent?: string;
}): Promise<void> {
  try {
    const config = await TrackingConfigModel.findOne({ key: 'default' }).lean();
    const metaPixelId = config?.metaPixelId || env.META_PIXEL_ID;
    const metaCapiToken = config?.metaCapiToken || env.META_CAPI_TOKEN;
    const tiktokPixelId = config?.tiktokPixelId || env.TIKTOK_PIXEL_ID;
    const tiktokToken = config?.tiktokAccessToken || env.TIKTOK_ACCESS_TOKEN;

    // [SECTION: Meta Conversion API]
    if (metaPixelId && metaCapiToken && !metaCapiToken.startsWith('demo-')) {
      await fetch(`https://graph.facebook.com/v20.0/${metaPixelId}/events?access_token=${metaCapiToken}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          data: [
            {
              event_name: params.eventName,
              event_time: Math.floor(Date.now() / 1000),
              event_id: `${params.eventName}_${params.orderNumber}`,
              action_source: 'website',
              user_data: {
                ph: [sha256(params.phone)],
                ...(params.email ? { em: [sha256(params.email)] } : {}),
                client_ip_address: params.clientIp,
                client_user_agent: params.userAgent,
              },
              custom_data: {
                currency: 'BDT',
                value: params.valueBdt,
                order_id: params.orderNumber,
              },
            },
          ],
        }),
      });
    }

    // [SECTION: TikTok Events API]
    if (tiktokPixelId && tiktokToken && !tiktokToken.startsWith('demo-')) {
      await fetch('https://business-api.tiktok.com/open_api/v1.3/event/track/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Access-Token': tiktokToken,
        },
        body: JSON.stringify({
          event_source: 'web',
          event_source_id: tiktokPixelId,
          data: [
            {
              event: params.eventName === 'Purchase' ? 'CompletePayment' : 'InitiateCheckout',
              event_time: Math.floor(Date.now() / 1000),
              event_id: `${params.eventName}_${params.orderNumber}`,
              user: { phone: sha256(params.phone) },
              properties: { currency: 'BDT', value: params.valueBdt },
            },
          ],
        }),
      });
    }
  } catch (error) {
    console.error('[CAPI ERROR] Server-side event dispatch failed:', error);
  }
}
