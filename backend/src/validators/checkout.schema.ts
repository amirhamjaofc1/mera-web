/**
 * @file checkout.schema.ts
 * @description Zod schemas for server-side cart calculation, debounced incomplete-order lead capture,
 * and 10-second guest express checkout.
 */

import { z } from 'zod';

const bdPhoneRegex = /^(?:\+?88)?01[3-9]\d{8}$/;

export const cartItemInputSchema = z.object({
  productId: z.string().min(12),
  sku: z.string().min(2),
  quantity: z.coerce.number().int().min(1).max(50),
});

export const calculateCheckoutSchema = z.object({
  items: z.array(cartItemInputSchema).min(1, 'Cart cannot be empty.'),
  cityZone: z.enum(['INSIDE_DHAKA', 'OUTSIDE_DHAKA']).default('INSIDE_DHAKA'),
  promoCode: z.string().trim().optional(),
  loyaltyPointsToRedeem: z.coerce.number().int().nonnegative().default(0),
});

export const incompleteOrderSchema = z.object({
  sessionId: z.string().min(6).max(120),
  name: z.string().max(100).optional(),
  phone: z.string().min(6).max(20),
  address: z.string().max(300).optional(),
  cityZone: z.enum(['INSIDE_DHAKA', 'OUTSIDE_DHAKA']).default('INSIDE_DHAKA'),
  items: z.array(cartItemInputSchema).default([]),
});

export const placeOrderSchema = z.object({
  sessionId: z.string().optional(),
  name: z.string().min(2, 'Full name is required.').max(100),
  phone: z.string().regex(bdPhoneRegex, 'Enter a valid 11-digit BD mobile number (01XXXXXXXXX).'),
  email: z.string().email().optional().or(z.literal('')),
  address: z.string().min(5, 'Full delivery address is required.').max(300),
  cityZone: z.enum(['INSIDE_DHAKA', 'OUTSIDE_DHAKA']).default('INSIDE_DHAKA'),
  paymentMethod: z.enum(['COD', 'PARTIAL_ADVANCE', 'BKASH', 'NAGAD', 'SSLCOMMERZ']).default('COD'),
  items: z.array(cartItemInputSchema).min(1, 'At least one fragrance is required.'),
  promoCode: z.string().trim().optional(),
  loyaltyPointsToRedeem: z.coerce.number().int().nonnegative().default(0),
  notes: z.string().max(300).optional(),
});
