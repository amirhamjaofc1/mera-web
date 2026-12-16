/**
 * @file checkout.controller.ts
 * @description Express Checkout endpoints:
 *  - Server-side price & bundle calculation
 *  - Debounced incomplete-order lead capture
 *  - 10-second guest order placement (with Fraud Check, Stock Deduction, CAPI & SMS/WhatsApp hooks)
 */

import { NextFunction, Request, Response } from 'express';
import { CouponAffiliateModel } from '../models/CouponAffiliate.model';
import { IncompleteOrderModel } from '../models/IncompleteOrder.model';
import { OrderModel } from '../models/Order.model';
import { ProductModel } from '../models/Product.model';
import { sendServerConversionEvent } from '../services/capi.service';
import { assessCustomerFraudRisk, normalizeBdPhone } from '../services/fraud.service';
import { triggerOrderNotification } from '../services/notification.service';
import { initiateGatewayPayment } from '../services/payment.service';
import { calculateOrderPricing } from '../services/pricing.service';

/**
 * Generates a unique human-readable order number (`#MERA-XXXX`).
 */
export async function generateOrderNumber(): Promise<string> {
  const count = await OrderModel.countDocuments();
  const randomTail = Math.floor(100 + Math.random() * 899);
  return `#MERA-${1001 + count}${randomTail}`.slice(0, 12);
}

/**
 * POST /api/v1/checkout/calculate
 */
export async function calculateCheckout(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await calculateOrderPricing(req.body);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/v1/checkout/incomplete
 * Upserts debounced customer Name/Phone/Address as they type in the Express Checkout form.
 */
export async function captureIncompleteOrder(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { sessionId, name, phone, address, cityZone, items } = req.body;
    const normalizedPhone = normalizeBdPhone(phone);

    let estimatedTotal = 0;
    const cartSnapshot: Array<Record<string, unknown>> = [];

    if (Array.isArray(items) && items.length > 0) {
      try {
        const calc = await calculateOrderPricing({ items, cityZone });
        estimatedTotal = calc.grandTotal;
        for (const item of calc.items) {
          cartSnapshot.push({
            productId: item.productId.toString(),
            productName: item.productName,
            sku: item.sku,
            sizeLabel: item.sizeLabel,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
          });
        }
      } catch {
        // Ignore pricing errors on partial drafts
      }
    }

    const doc = await IncompleteOrderModel.findOneAndUpdate(
      { sessionId },
      {
        $set: {
          name,
          phone: normalizedPhone,
          address,
          cityZone,
          ...(cartSnapshot.length > 0 ? { cartSnapshot, estimatedTotal } : {}),
          lastTypedAt: new Date(),
        },
      },
      { upsert: true, new: true }
    );

    res.json({ success: true, data: { id: doc._id, status: doc.status } });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/v1/checkout/order
 * Places a confirmed guest or logged-in order with authoritative server-side pricing.
 */
export async function placeExpressOrder(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const {
      sessionId,
      name,
      phone,
      email,
      address,
      cityZone,
      paymentMethod,
      items,
      promoCode,
      loyaltyPointsToRedeem,
      notes,
    } = req.body;

    const normalizedPhone = normalizeBdPhone(phone);

    // 1. Authoritative server-side price & stock verification
    const pricingResult = await calculateOrderPricing({
      items,
      cityZone,
      promoCode,
      loyaltyPointsToRedeem,
      paymentMethod,
    });

    // 2. Fraud risk assessment
    const fraud = await assessCustomerFraudRisk(normalizedPhone, pricingResult.grandTotal);

    // 3. Create Order
    const orderNumber = await generateOrderNumber();
    const order = await OrderModel.create({
      orderNumber,
      source: 'WEB',
      customer: {
        name,
        phone: normalizedPhone,
        email: email || undefined,
        address,
        cityZone,
      },
      items: pricingResult.items,
      pricing: {
        subtotal: pricingResult.subtotal,
        bundleDiscount: pricingResult.bundleDiscount,
        promoDiscount: pricingResult.promoDiscount,
        loyaltyRedeemed: pricingResult.loyaltyRedeemed,
        shippingFee: pricingResult.shippingFee,
        advancePaid: pricingResult.advancePaid,
        codDue: pricingResult.codDue,
        grandTotal: pricingResult.grandTotal,
      },
      payment: {
        method: paymentMethod,
        status:
          paymentMethod === 'COD'
            ? 'UNPAID'
            : paymentMethod === 'PARTIAL_ADVANCE'
            ? 'PARTIAL'
            : 'UNPAID',
      },
      fraudRisk: {
        score: fraud.score,
        level: fraud.level,
        reasons: fraud.reasons,
      },
      status: 'PENDING',
      affiliateCode: pricingResult.appliedAffiliateCode,
      notes,
    });

    // 4. Deduct inventory stock per variant
    for (const item of pricingResult.items) {
      await ProductModel.updateOne(
        { _id: item.productId, 'variants.sku': item.sku },
        { $inc: { 'variants.$.stock': -item.quantity } }
      );
    }

    // 5. Update affiliate commission if promo code was used
    if (pricingResult.appliedAffiliateCode) {
      const affiliate = await CouponAffiliateModel.findOne({
        code: pricingResult.appliedAffiliateCode,
      });
      if (affiliate) {
        const commission = Math.round(
          (pricingResult.grandTotal * affiliate.commissionRatePercent) / 100
        );
        affiliate.usageCount += 1;
        affiliate.totalRevenueGenerated += pricingResult.grandTotal;
        affiliate.commissionOwed += commission;
        await affiliate.save();
      }
    }

    // 6. Mark matching incomplete order as CONVERTED
    if (sessionId) {
      await IncompleteOrderModel.updateOne(
        { sessionId },
        { $set: { status: 'CONVERTED', convertedOrderId: order._id } }
      );
    }

    // 7. Fire non-blocking Meta CAPI / TikTok Events API + SMS/WhatsApp confirmation
    void sendServerConversionEvent({
      eventName: 'Purchase',
      orderNumber: order.orderNumber,
      valueBdt: order.pricing.grandTotal,
      phone: normalizedPhone,
      email: email || undefined,
      clientIp: req.ip,
      userAgent: req.headers['user-agent'],
    });

    void triggerOrderNotification({
      orderId: order._id,
      phone: normalizedPhone,
      customerName: name,
      orderNumber: order.orderNumber,
      event: 'CONFIRMED',
    });

    // 8. Payment gateway hook if online payment selected
    let paymentRedirect: { gatewayUrl: string; referenceId: string } | null = null;
    if (paymentMethod === 'BKASH' || paymentMethod === 'NAGAD' || paymentMethod === 'SSLCOMMERZ') {
      paymentRedirect = initiateGatewayPayment({
        gateway: paymentMethod,
        orderNumber: order.orderNumber,
        amountBdt: order.pricing.grandTotal,
      });
    }

    res.status(201).json({
      success: true,
      data: {
        orderNumber: order.orderNumber,
        grandTotal: order.pricing.grandTotal,
        codDue: order.pricing.codDue,
        fraudLevel: order.fraudRisk.level,
        paymentRedirect,
      },
    });
  } catch (error) {
    next(error);
  }
}
