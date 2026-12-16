/**
 * @file fraud.service.ts
 * @description Customer Fraud Checker & Risk Score Engine.
 * Evaluates a customer's phone number against historical orders (delivered vs returned/cancelled)
 * and flags high-risk orders with color-coded risk levels before courier dispatch.
 */

import { OrderModel } from '../models/Order.model';

export interface FraudAssessment {
  phone: string;
  totalOrders: number;
  deliveredOrders: number;
  returnedOrders: number;
  cancelledOrders: number;
  returnRatioPercent: number;
  score: number; // 0 (safest) to 100 (highest risk)
  level: 'LOW' | 'MEDIUM' | 'HIGH';
  reasons: string[];
}

/**
 * Normalizes Bangladeshi phone numbers to `01XXXXXXXXX` for consistent history lookup.
 */
export function normalizeBdPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('8801') && digits.length === 13) {
    return digits.slice(2);
  }
  return digits;
}

/**
 * Evaluates delivery vs return history for a phone number and returns a deterministic risk score.
 */
export async function assessCustomerFraudRisk(
  rawPhone: string,
  orderTotal = 0
): Promise<FraudAssessment> {
  const phone = normalizeBdPhone(rawPhone);
  const history = await OrderModel.find({ 'customer.phone': { $regex: phone.slice(-10) } })
    .select('status pricing.grandTotal createdAt')
    .lean();

  const totalOrders = history.length;
  const deliveredOrders = history.filter((o) => o.status === 'DELIVERED').length;
  const returnedOrders = history.filter((o) => o.status === 'RETURNED').length;
  const cancelledOrders = history.filter((o) => o.status === 'CANCELLED').length;

  const completedOrFailed = deliveredOrders + returnedOrders;
  const returnRatioPercent =
    completedOrFailed > 0 ? Math.round((returnedOrders / completedOrFailed) * 100) : 0;

  let score = 12; // Baseline low risk for first-time shoppers
  const reasons: string[] = [];

  if (totalOrders === 0) {
    reasons.push('First-time customer (no prior delivery history).');
  }

  if (returnedOrders >= 2 || returnRatioPercent >= 40) {
    score += 55;
    reasons.push(`High return history: ${returnedOrders} returned (${returnRatioPercent}% return rate).`);
  } else if (returnedOrders === 1) {
    score += 25;
    reasons.push('1 previous returned parcel on record.');
  }

  if (cancelledOrders >= 2) {
    score += 20;
    reasons.push(`${cancelledOrders} previously cancelled orders.`);
  }

  if (orderTotal >= 12000 && deliveredOrders === 0) {
    score += 18;
    reasons.push('High-value COD order (৳12,000+) without prior delivered history.');
  }

  if (deliveredOrders >= 2 && returnedOrders === 0) {
    score = Math.max(5, score - 10);
    reasons.push(`Trusted repeat buyer (${deliveredOrders} successful deliveries).`);
  }

  score = Math.min(100, Math.max(0, score));
  const level: 'LOW' | 'MEDIUM' | 'HIGH' =
    score >= 60 ? 'HIGH' : score >= 30 ? 'MEDIUM' : 'LOW';

  return {
    phone,
    totalOrders,
    deliveredOrders,
    returnedOrders,
    cancelledOrders,
    returnRatioPercent,
    score,
    level,
    reasons,
  };
}
