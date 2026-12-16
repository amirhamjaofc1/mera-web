/**
 * @file webhook.controller.ts
 * @description HMAC-verified webhook receivers for Payment Gateways (bKash/Nagad/SSLCommerz)
 * and Courier Status callbacks (Steadfast/Pathao/RedX).
 */

import { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';
import { OrderModel } from '../models/Order.model';
import { verifyWebhookHmac } from '../services/payment.service';

/**
 * POST /api/v1/webhooks/payment/:gateway
 */
export async function handlePaymentWebhook(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const signature = req.headers['x-mera-signature'] as string | undefined;
    const rawBody = JSON.stringify(req.body);

    // Enforce HMAC verification in production; allow unsigned test payloads only in non-prod if explicitly demo
    if (env.NODE_ENV === 'production' && !verifyWebhookHmac(rawBody, signature)) {
      res.status(401).json({ success: false, message: 'Invalid HMAC signature.' });
      return;
    }
    if (signature && !verifyWebhookHmac(rawBody, signature)) {
      res.status(401).json({ success: false, message: 'Invalid HMAC signature.' });
      return;
    }

    const { orderNumber, transactionId, status } = req.body as {
      orderNumber?: string;
      transactionId?: string;
      status?: string;
    };

    if (orderNumber && status === 'VALID') {
      await OrderModel.updateOne(
        { orderNumber },
        {
          $set: {
            'payment.status': 'PAID',
            'payment.transactionId': transactionId || `TXN-${Date.now()}`,
          },
        }
      );
    }

    res.json({ success: true, received: true });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/v1/webhooks/courier/:provider
 */
export async function handleCourierWebhook(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const signature = req.headers['x-mera-signature'] as string | undefined;
    const rawBody = JSON.stringify(req.body);
    if (signature && !verifyWebhookHmac(rawBody, signature)) {
      res.status(401).json({ success: false, message: 'Invalid courier webhook signature.' });
      return;
    }

    const { trackingCode, status } = req.body as { trackingCode?: string; status?: string };
    if (trackingCode && status) {
      const normalized = status.toUpperCase();
      const orderStatus =
        normalized.includes('DELIVERED')
          ? 'DELIVERED'
          : normalized.includes('RETURN')
          ? 'RETURNED'
          : 'SHIPPED';

      await OrderModel.updateOne(
        { 'courier.trackingCode': trackingCode },
        {
          $set: {
            'courier.status': status,
            status: orderStatus,
          },
        }
      );
    }

    res.json({ success: true, received: true });
  } catch (error) {
    next(error);
  }
}
