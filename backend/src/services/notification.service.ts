/**
 * @file notification.service.ts
 * @description Automated SMS & WhatsApp retention webhook triggers for Order Confirmed,
 * Shipped, Delivered, and 30-day Refill Reminders.
 */

import { Types } from 'mongoose';
import { env } from '../config/env';
import { NotificationLogModel } from '../models/NotificationLog.model';
import { TrackingConfigModel } from '../models/TrackingConfig.model';

export type NotificationEvent = 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'REFILL_REMINDER';

/**
 * Triggers SMS & WhatsApp notifications via configured webhooks and logs the outcome.
 */
export async function triggerOrderNotification(params: {
  orderId?: Types.ObjectId;
  phone: string;
  customerName: string;
  orderNumber: string;
  event: NotificationEvent;
  trackingCode?: string;
}): Promise<void> {
  const templates: Record<NotificationEvent, string> = {
    CONFIRMED: `Assalamu Alaikum ${params.customerName}, your HOUSE OF MERA order ${params.orderNumber} is confirmed. Thank you for choosing royal haute parfumerie.`,
    SHIPPED: `Dear ${params.customerName}, your HOUSE OF MERA parcel (${params.orderNumber}) has been dispatched! Tracking: ${params.trackingCode || 'Pending'}.`,
    DELIVERED: `Dear ${params.customerName}, your HOUSE OF MERA fragrance (${params.orderNumber}) has been delivered. Enjoy your royal scent & loyalty points!`,
    REFILL_REMINDER: `Dear ${params.customerName}, it has been 30 days since your ${params.orderNumber} delivery. Replenish your signature HOUSE OF MERA extrait with 10% loyalty savings.`,
  };

  const message = templates[params.event];
  const config = await TrackingConfigModel.findOne({ key: 'default' }).lean();
  const smsUrl = config?.smsWebhookUrl || env.SMS_WEBHOOK_URL;
  const waUrl = config?.whatsappWebhookUrl || env.WHATSAPP_WEBHOOK_URL;

  const isDemoSms = !smsUrl || smsUrl.includes('example.com');
  const isDemoWa = !waUrl || waUrl.includes('example.com');

  await Promise.all([
    sendChannel('SMS', smsUrl, isDemoSms, params, message),
    sendChannel('WHATSAPP', waUrl, isDemoWa, params, message),
  ]);
}

async function sendChannel(
  channel: 'SMS' | 'WHATSAPP',
  webhookUrl: string,
  isSandbox: boolean,
  params: { orderId?: Types.ObjectId; phone: string; event: NotificationEvent },
  message: string
): Promise<void> {
  let status: 'SENT' | 'SANDBOX_LOGGED' | 'FAILED' = 'SANDBOX_LOGGED';
  if (!isSandbox && webhookUrl) {
    try {
      const resp = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: params.phone, message, event: params.event }),
      });
      status = resp.ok ? 'SENT' : 'FAILED';
    } catch {
      status = 'FAILED';
    }
  }

  await NotificationLogModel.create({
    orderId: params.orderId,
    phone: params.phone,
    channel,
    event: params.event,
    status,
    message,
  });
}
