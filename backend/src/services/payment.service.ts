/**
 * @file payment.service.ts
 * @description Payment gateway hooks (bKash, Nagad, SSLCommerz) and HMAC-SHA256 webhook verification.
 */

import crypto from 'crypto';
import { env } from '../config/env';

/**
 * Verifies an HMAC-SHA256 webhook signature header in constant time.
 */
export function verifyWebhookHmac(rawBody: string, signatureHeader: string | undefined): boolean {
  if (!signatureHeader) return false;
  const expected = crypto
    .createHmac('sha256', env.WEBHOOK_HMAC_SECRET)
    .update(rawBody)
    .digest('hex');

  const sigBuffer = Buffer.from(signatureHeader.replace(/^sha256=/, ''), 'utf8');
  const expBuffer = Buffer.from(expected, 'utf8');
  if (sigBuffer.length !== expBuffer.length) return false;
  return crypto.timingSafeEqual(sigBuffer, expBuffer);
}

/**
 * Generates a payment initiation redirect URL or sandbox reference for bKash/Nagad/SSLCommerz.
 */
export function initiateGatewayPayment(params: {
  gateway: 'BKASH' | 'NAGAD' | 'SSLCOMMERZ';
  orderNumber: string;
  amountBdt: number;
}): { gatewayUrl: string; referenceId: string; isSandbox: boolean } {
  const referenceId = `${params.gateway}-${params.orderNumber.replace('#', '')}-${Date.now().toString().slice(-5)}`;
  const isSandbox =
    env.BKASH_APP_KEY.startsWith('demo-') ||
    env.NAGAD_MERCHANT_ID.startsWith('demo-') ||
    env.SSLCOMMERZ_STORE_ID.startsWith('demo-');

  return {
    gatewayUrl: `${env.APP_URL}/track?query=${encodeURIComponent(params.orderNumber)}&paymentRef=${referenceId}`,
    referenceId,
    isSandbox,
  };
}
