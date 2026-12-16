/**
 * @file order.controller.ts
 * @description Public order tracking, Admin order management, Fraud Check, Incomplete Order recovery,
 * 1-click Courier Dispatch, and Showroom POS sale handler.
 */

import { NextFunction, Request, Response } from 'express';
import { recordAuditLog } from '../middleware/audit.middleware';
import { AppError } from '../middleware/error.middleware';
import { CourierDispatchModel } from '../models/CourierDispatch.model';
import { IncompleteOrderModel } from '../models/IncompleteOrder.model';
import { LoyaltyTransactionModel } from '../models/LoyaltyTransaction.model';
import { OrderModel } from '../models/Order.model';
import { ProductModel } from '../models/Product.model';
import { UserModel } from '../models/User.model';
import { dispatchToCourier } from '../services/courier.service';
import { assessCustomerFraudRisk, normalizeBdPhone } from '../services/fraud.service';
import { triggerOrderNotification } from '../services/notification.service';
import { calculateOrderPricing } from '../services/pricing.service';
import { generateOrderNumber } from './checkout.controller';

/**
 * GET /api/v1/orders/track?query=#MERA-1001
 * Public tracking portal lookup by Order Number or Phone Number.
 */
export async function trackPublicOrder(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const query = String(req.query.query || '').trim();
    if (!query) throw new AppError('Enter an Order ID (#MERA-XXXX) or Phone Number.', 400);

    const normalized = query.toUpperCase().startsWith('#') ? query.toUpperCase() : `#${query.toUpperCase()}`;
    const phoneDigits = normalizeBdPhone(query);

    const orders = await OrderModel.find({
      $or: [
        { orderNumber: normalized },
        { orderNumber: query.toUpperCase() },
        ...(phoneDigits.length >= 8 ? [{ 'customer.phone': { $regex: phoneDigits.slice(-10) } }] : []),
      ],
    })
      .select(
        'orderNumber status customer.name customer.cityZone items.productName items.sizeLabel items.quantity pricing.grandTotal pricing.codDue courier createdAt updatedAt'
      )
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    res.json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/v1/admin/orders
 */
export async function listAdminOrders(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { status, risk, search } = req.query;
    const filter: Record<string, unknown> = {};
    if (typeof status === 'string' && status) filter.status = status;
    if (typeof risk === 'string' && risk) filter['fraudRisk.level'] = risk;
    if (typeof search === 'string' && search.trim()) {
      const q = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { orderNumber: { $regex: q, $options: 'i' } },
        { 'customer.name': { $regex: q, $options: 'i' } },
        { 'customer.phone': { $regex: q, $options: 'i' } },
      ];
    }

    const orders = await OrderModel.find(filter).sort({ createdAt: -1 }).limit(100).lean();
    res.json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/v1/admin/orders/:id/status
 */
export async function updateOrderStatus(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const order = await OrderModel.findById(req.params.id);
    if (!order) throw new AppError('Order not found.', 404);

    const previousStatus = order.status;
    order.status = req.body.status;
    if (req.body.notes) order.notes = req.body.notes;
    if (!order.moderatorId && req.user?.userId) {
      order.moderatorId = req.user.userId as unknown as typeof order.moderatorId;
    }

    // Credit loyalty points on first transition to DELIVERED (1 point per ৳100)
    if (previousStatus !== 'DELIVERED' && order.status === 'DELIVERED') {
      const earnedPoints = Math.floor(order.pricing.grandTotal / 100);
      if (earnedPoints > 0) {
        await LoyaltyTransactionModel.create({
          phone: order.customer.phone,
          orderId: order._id,
          type: 'EARNED',
          points: earnedPoints,
          description: `Earned from delivered order ${order.orderNumber}`,
        });
        await UserModel.updateOne(
          { phone: order.customer.phone },
          { $inc: { loyaltyPoints: earnedPoints } }
        );
      }
      void triggerOrderNotification({
        orderId: order._id,
        phone: order.customer.phone,
        customerName: order.customer.name,
        orderNumber: order.orderNumber,
        event: 'DELIVERED',
      });
    }

    await order.save();
    await recordAuditLog({
      req,
      action: 'ORDER_STATUS_CHANGE',
      targetCollection: 'Order',
      targetId: order._id.toString(),
      before: { status: previousStatus },
      after: { status: order.status },
    });

    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/v1/admin/orders/:id/dispatch
 * 1-click dispatch to Steadfast, Pathao, or RedX.
 */
export async function dispatchOrderCourier(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const order = await OrderModel.findById(req.params.id);
    if (!order) throw new AppError('Order not found.', 404);

    const result = await dispatchToCourier(order, req.body.provider, req.body.deliveryCharge);

    order.courier = {
      provider: result.provider,
      trackingCode: result.trackingCode,
      consignmentId: result.consignmentId,
      deliveryCharge: result.deliveryCharge,
      returnCharge: order.courier?.returnCharge || 0,
      status: result.courierStatus,
    };
    order.status = 'SHIPPED';
    await order.save();

    await CourierDispatchModel.create({
      orderId: order._id,
      provider: result.provider,
      consignmentId: result.consignmentId,
      trackingCode: result.trackingCode,
      payload: result.rawPayload,
      response: result.rawResponse,
      dispatchedBy: req.user?.email || 'admin',
    });

    await recordAuditLog({
      req,
      action: 'COURIER_DISPATCH',
      targetCollection: 'Order',
      targetId: order._id.toString(),
      after: { provider: result.provider, trackingCode: result.trackingCode },
    });

    void triggerOrderNotification({
      orderId: order._id,
      phone: order.customer.phone,
      customerName: order.customer.name,
      orderNumber: order.orderNumber,
      event: 'SHIPPED',
      trackingCode: result.trackingCode,
    });

    res.json({ success: true, data: { order, dispatch: result } });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/v1/admin/orders/:id (SUPER_ADMIN only)
 */
export async function deleteAdminOrder(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const order = await OrderModel.findByIdAndDelete(req.params.id).lean();
    if (!order) throw new AppError('Order not found.', 404);

    await recordAuditLog({
      req,
      action: 'ORDER_DELETE',
      targetCollection: 'Order',
      targetId: String(req.params.id),
      before: { orderNumber: order.orderNumber, grandTotal: order.pricing.grandTotal },
    });

    res.json({ success: true, message: `Order ${order.orderNumber} deleted.` });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/v1/admin/fraud-check/:phone
 */
export async function checkCustomerFraud(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const assessment = await assessCustomerFraudRisk(String(req.params.phone));
    res.json({ success: true, data: assessment });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/v1/admin/incomplete-orders
 */
export async function listIncompleteOrders(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const leads = await IncompleteOrderModel.find({ status: { $ne: 'CONVERTED' } })
      .sort({ lastTypedAt: -1 })
      .limit(100)
      .lean();
    res.json({ success: true, count: leads.length, data: leads });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/v1/admin/incomplete-orders/:id/convert
 * 1-click convert an abandoned checkout lead into a confirmed order.
 */
export async function convertIncompleteOrder(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const lead = await IncompleteOrderModel.findById(req.params.id);
    if (!lead) throw new AppError('Incomplete order lead not found.', 404);
    if (!lead.cartSnapshot || lead.cartSnapshot.length === 0) {
      throw new AppError('Lead has no cart items to convert.', 400);
    }

    const pricingResult = await calculateOrderPricing({
      items: lead.cartSnapshot.map((i) => ({
        productId: i.productId,
        sku: i.sku,
        quantity: i.quantity,
      })),
      cityZone: lead.cityZone,
      paymentMethod: 'COD',
    });

    const fraud = await assessCustomerFraudRisk(lead.phone, pricingResult.grandTotal);
    const orderNumber = await generateOrderNumber();

    const order = await OrderModel.create({
      orderNumber,
      source: 'MODERATOR',
      customer: {
        name: lead.name || 'Recovered Customer',
        phone: lead.phone,
        address: lead.address || 'Dhaka (Confirmed by Moderator)',
        cityZone: lead.cityZone,
      },
      items: pricingResult.items,
      pricing: {
        subtotal: pricingResult.subtotal,
        bundleDiscount: pricingResult.bundleDiscount,
        promoDiscount: pricingResult.promoDiscount,
        loyaltyRedeemed: pricingResult.loyaltyRedeemed,
        shippingFee: pricingResult.shippingFee,
        advancePaid: 0,
        codDue: pricingResult.grandTotal,
        grandTotal: pricingResult.grandTotal,
      },
      payment: { method: 'COD', status: 'UNPAID' },
      fraudRisk: { score: fraud.score, level: fraud.level, reasons: fraud.reasons },
      status: 'CONFIRMED',
      moderatorId: req.user?.userId,
    });

    for (const item of pricingResult.items) {
      await ProductModel.updateOne(
        { _id: item.productId, 'variants.sku': item.sku },
        { $inc: { 'variants.$.stock': -item.quantity } }
      );
    }

    lead.status = 'CONVERTED';
    lead.convertedOrderId = order._id;
    await lead.save();

    res.status(201).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/v1/admin/pos/sale
 * Fast Showroom POS mode: creates a DELIVERED walk-in order and deducts online inventory.
 */
export async function createPosSale(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { customerName, customerPhone, items, promoCode, paymentMethod } = req.body;
    const pricingResult = await calculateOrderPricing({
      items,
      cityZone: 'INSIDE_DHAKA',
      promoCode,
      paymentMethod,
      isPos: true,
    });

    const orderNumber = await generateOrderNumber();
    const order = await OrderModel.create({
      orderNumber,
      source: 'POS',
      customer: {
        name: customerName,
        phone: normalizeBdPhone(customerPhone),
        address: 'HOUSE OF MERA Flagship Boutique, Banani, Dhaka',
        cityZone: 'INSIDE_DHAKA',
      },
      items: pricingResult.items,
      pricing: {
        subtotal: pricingResult.subtotal,
        bundleDiscount: pricingResult.bundleDiscount,
        promoDiscount: pricingResult.promoDiscount,
        loyaltyRedeemed: pricingResult.loyaltyRedeemed,
        shippingFee: 0,
        advancePaid: pricingResult.grandTotal,
        codDue: 0,
        grandTotal: pricingResult.grandTotal,
      },
      payment: { method: paymentMethod, status: 'PAID' },
      courier: {
        provider: 'SHOWROOM',
        deliveryCharge: 0,
        returnCharge: 0,
        status: 'Handed Over at Boutique',
      },
      fraudRisk: { score: 0, level: 'LOW', reasons: ['In-person Showroom POS'] },
      status: 'DELIVERED',
      moderatorId: req.user?.userId,
      affiliateCode: pricingResult.appliedAffiliateCode,
    });

    for (const item of pricingResult.items) {
      await ProductModel.updateOne(
        { _id: item.productId, 'variants.sku': item.sku },
        { $inc: { 'variants.$.stock': -item.quantity } }
      );
    }

    await recordAuditLog({
      req,
      action: 'POS_SALE',
      targetCollection: 'Order',
      targetId: order._id.toString(),
      after: { orderNumber, grandTotal: order.pricing.grandTotal },
    });

    res.status(201).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
}
