/**
 * @file order.schema.ts
 * @description Zod schemas for admin order status updates, 1-click courier dispatch, and showroom POS sales.
 */

import { z } from 'zod';

export const updateOrderStatusSchema = z.object({
  status: z.enum([
    'PENDING',
    'CONFIRMED',
    'PACKED',
    'SHIPPED',
    'DELIVERED',
    'RETURNED',
    'CANCELLED',
  ]),
  notes: z.string().max(300).optional(),
});

export const dispatchCourierSchema = z.object({
  provider: z.enum(['STEADFAST', 'PATHAO', 'REDX']),
  deliveryCharge: z.coerce.number().nonnegative().optional(),
});

export const posSaleSchema = z.object({
  customerName: z.string().min(2).default('Walk-In Boutique Guest'),
  customerPhone: z.string().min(6).default('01700000000'),
  items: z
    .array(
      z.object({
        productId: z.string().min(12),
        sku: z.string().min(2),
        quantity: z.coerce.number().int().min(1).max(50),
      })
    )
    .min(1),
  promoCode: z.string().optional(),
  paymentMethod: z.enum(['CASH_POS', 'BKASH', 'NAGAD', 'SSLCOMMERZ']).default('CASH_POS'),
});
