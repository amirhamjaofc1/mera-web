/**
 * @file courier.service.ts
 * @description 1-Click Multi-Courier Integration Adapter for Steadfast, Pathao, and RedX.
 * Automatically uses live APIs when production keys are configured, or deterministic sandbox
 * responses when `demo-*` keys are active.
 */

import crypto from 'crypto';
import { env } from '../config/env';
import { IOrder } from '../models/Order.model';

export type DispatchProvider = 'STEADFAST' | 'PATHAO' | 'REDX';

export interface CourierDispatchResult {
  provider: DispatchProvider;
  consignmentId: string;
  trackingCode: string;
  deliveryCharge: number;
  courierStatus: string;
  rawPayload: Record<string, unknown>;
  rawResponse: Record<string, unknown>;
  isSandbox: boolean;
}

/**
 * Dispatches an order to Steadfast, Pathao, or RedX and returns tracking & consignment metadata.
 */
export async function dispatchToCourier(
  order: IOrder,
  provider: DispatchProvider,
  customDeliveryCharge?: number
): Promise<CourierDispatchResult> {
  const defaultCharge = order.customer.cityZone === 'INSIDE_DHAKA' ? 70 : 130;
  const deliveryCharge = customDeliveryCharge ?? defaultCharge;

  const payload: Record<string, unknown> = {
    invoice: order.orderNumber,
    recipient_name: order.customer.name,
    recipient_phone: order.customer.phone,
    recipient_address: order.customer.address,
    cod_amount: order.pricing.codDue,
    note: `HOUSE OF MERA - ${order.items.map((i) => `${i.productName} (${i.sizeLabel}) x${i.quantity}`).join(', ')}`,
  };

  // Check whether live credentials or demo keys are active
  const isSandbox =
    (provider === 'STEADFAST' && env.STEADFAST_API_KEY.startsWith('demo-')) ||
    (provider === 'PATHAO' && env.PATHAO_CLIENT_ID.startsWith('demo-')) ||
    (provider === 'REDX' && env.REDX_API_TOKEN.startsWith('demo-'));

  if (isSandbox) {
    const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
    const prefix = provider === 'STEADFAST' ? 'SF' : provider === 'PATHAO' ? 'PT' : 'RX';
    const trackingCode = `${prefix}-${order.orderNumber.replace('#', '')}-${suffix}`;
    const consignmentId = `CNS-${Date.now().toString().slice(-6)}-${suffix}`;

    return {
      provider,
      consignmentId,
      trackingCode,
      deliveryCharge,
      courierStatus: 'Pickup Requested (Sandbox)',
      rawPayload: payload,
      rawResponse: {
        status: 200,
        message: `Sandbox dispatch created for ${provider}`,
        tracking_code: trackingCode,
        consignment_id: consignmentId,
      },
      isSandbox: true,
    };
  }

  // Live API dispatch (Steadfast example; Pathao/RedX follow same pattern)
  if (provider === 'STEADFAST') {
    const response = await fetch(`${env.STEADFAST_BASE_URL}/create_order`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Api-Key': env.STEADFAST_API_KEY,
        'Secret-Key': env.STEADFAST_SECRET_KEY,
      },
      body: JSON.stringify(payload),
    });
    const data = (await response.json()) as Record<string, unknown>;
    const consignment = (data.consignment || {}) as Record<string, unknown>;
    return {
      provider,
      consignmentId: String(consignment.consignment_id || `SF-${Date.now()}`),
      trackingCode: String(consignment.tracking_code || `SF-${order.orderNumber}`),
      deliveryCharge,
      courierStatus: 'In Review',
      rawPayload: payload,
      rawResponse: data,
      isSandbox: false,
    };
  }

  // Pathao & RedX live fetch wrappers
  const endpoint =
    provider === 'PATHAO'
      ? `${env.PATHAO_BASE_URL}/aladdin/api/v1/orders`
      : `${env.REDX_BASE_URL}/parcel`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${provider === 'PATHAO' ? env.PATHAO_CLIENT_SECRET : env.REDX_API_TOKEN}`,
    },
    body: JSON.stringify(payload),
  });
  const data = (await response.json()) as Record<string, unknown>;
  const trackingCode = String(data.tracking_id || data.consignment_id || `${provider}-${Date.now()}`);

  return {
    provider,
    consignmentId: trackingCode,
    trackingCode,
    deliveryCharge,
    courierStatus: 'Dispatched',
    rawPayload: payload,
    rawResponse: data,
    isSandbox: false,
  };
}
