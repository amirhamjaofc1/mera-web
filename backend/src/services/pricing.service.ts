/**
 * @file pricing.service.ts
 * @description Authoritative server-side pricing engine for HOUSE OF MERA (BDT).
 * Never trusts client-submitted prices, discounts, or shipping fees.
 * Supports tiered bundle discounts ("Buy 2+ Full Bottles Get 10% Off", "3x10ml Discovery Set"),
 * promo/affiliate codes, loyalty point redemption, and Inside/Outside Dhaka shipping.
 */

import { CouponAffiliateModel } from '../models/CouponAffiliate.model';
import { CityZone, IOrderItem, PaymentMethod } from '../models/Order.model';
import { ProductModel } from '../models/Product.model';
import { AppError } from '../middleware/error.middleware';

export interface CartItemRequest {
  productId: string;
  sku: string;
  quantity: number;
}

export interface CalculatedPricingResult {
  items: IOrderItem[];
  subtotal: number;
  bundleDiscount: number;
  promoDiscount: number;
  loyaltyRedeemed: number;
  shippingFee: number;
  advancePaid: number;
  codDue: number;
  grandTotal: number;
  appliedAffiliateCode?: string;
}

export const SHIPPING_RATES: Record<CityZone, number> = {
  INSIDE_DHAKA: 70,
  OUTSIDE_DHAKA: 130,
};

/**
 * Resolves each requested item from MongoDB, checks available stock, and computes exact BDT totals.
 */
export async function calculateOrderPricing(params: {
  items: CartItemRequest[];
  cityZone: CityZone;
  promoCode?: string;
  loyaltyPointsToRedeem?: number;
  paymentMethod?: PaymentMethod;
  isPos?: boolean;
}): Promise<CalculatedPricingResult> {
  const resolvedItems: IOrderItem[] = [];
  let subtotal = 0;
  let totalFullBottles = 0;
  let totalDecants10ml = 0;

  // [SECTION: Resolve Products & Verify Stock]
  for (const reqItem of params.items) {
    const product = await ProductModel.findById(reqItem.productId).lean();
    if (!product || !product.isActive) {
      throw new AppError(`Product not found or unavailable (${reqItem.productId}).`, 404);
    }

    const variant = product.variants.find((v) => v.sku === reqItem.sku);
    if (!variant) {
      throw new AppError(`Variant SKU ${reqItem.sku} not found on ${product.name}.`, 400);
    }

    if (variant.stock < reqItem.quantity) {
      throw new AppError(
        `Insufficient stock for ${product.name} (${variant.sizeLabel}). Available: ${variant.stock}.`,
        409
      );
    }

    const lineTotal = variant.price * reqItem.quantity;
    subtotal += lineTotal;

    if (variant.type === 'FULL_BOTTLE') {
      totalFullBottles += reqItem.quantity;
    } else if (variant.type === 'DECANT' && variant.volumeMl === 10) {
      totalDecants10ml += reqItem.quantity;
    }

    resolvedItems.push({
      productId: product._id,
      productName: product.name,
      slug: product.slug,
      sku: variant.sku,
      sizeLabel: variant.sizeLabel,
      quantity: reqItem.quantity,
      unitPrice: variant.price,
      unitCogs: variant.cogs,
      unitPackaging: variant.packagingCost,
    });
  }

  // [SECTION: Tiered Bundle Discounts]
  // 1) "Buy 2+ Full Bottles Get 10% Off"
  // 2) "3x10ml Royal Discovery Set" gets flat ৳350 bundle savings
  let bundleDiscount = 0;
  if (totalFullBottles >= 2) {
    bundleDiscount += Math.round(subtotal * 0.1);
  } else if (totalDecants10ml >= 3) {
    bundleDiscount += 350;
  }

  // [SECTION: Promo / Influencer Code Validation]
  let promoDiscount = 0;
  let appliedAffiliateCode: string | undefined;
  if (params.promoCode && params.promoCode.trim().length > 0) {
    const normalizedCode = params.promoCode.trim().toUpperCase();
    const coupon = await CouponAffiliateModel.findOne({
      code: normalizedCode,
      isActive: true,
    }).lean();

    if (!coupon) {
      throw new AppError(`Promo code "${normalizedCode}" is invalid or expired.`, 400);
    }

    const afterBundle = Math.max(0, subtotal - bundleDiscount);
    if (coupon.discountType === 'PERCENT') {
      promoDiscount = Math.round((afterBundle * coupon.discountValue) / 100);
    } else {
      promoDiscount = Math.min(afterBundle, coupon.discountValue);
    }
    appliedAffiliateCode = coupon.code;
  }

  // [SECTION: Loyalty Points Redemption] (1 point = ৳1, capped at 20% of subtotal)
  const requestedLoyalty = Math.max(0, params.loyaltyPointsToRedeem || 0);
  const maxLoyaltyAllowed = Math.round(subtotal * 0.2);
  const loyaltyRedeemed = Math.min(requestedLoyalty, maxLoyaltyAllowed);

  // [SECTION: Shipping & Payment Split]
  // Free shipping on orders >= ৳5,000 or Showroom POS sales
  const netMerchandise = Math.max(0, subtotal - bundleDiscount - promoDiscount - loyaltyRedeemed);
  const shippingFee = params.isPos || netMerchandise >= 5000 ? 0 : SHIPPING_RATES[params.cityZone];
  const grandTotal = netMerchandise + shippingFee;

  let advancePaid = 0;
  let codDue = grandTotal;

  if (params.paymentMethod === 'PARTIAL_ADVANCE') {
    advancePaid = shippingFee > 0 ? shippingFee : 150;
    codDue = Math.max(0, grandTotal - advancePaid);
  } else if (
    params.paymentMethod === 'BKASH' ||
    params.paymentMethod === 'NAGAD' ||
    params.paymentMethod === 'SSLCOMMERZ' ||
    params.paymentMethod === 'CASH_POS'
  ) {
    advancePaid = grandTotal;
    codDue = 0;
  }

  return {
    items: resolvedItems,
    subtotal,
    bundleDiscount,
    promoDiscount,
    loyaltyRedeemed,
    shippingFee,
    advancePaid,
    codDue,
    grandTotal,
    appliedAffiliateCode,
  };
}
