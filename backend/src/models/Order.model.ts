/**
 * @file Order.model.ts
 * @description Mongoose schema for confirmed omnichannel orders (Web, F-Commerce, POS, Moderator),
 * including server-calculated BDT pricing, COGS snapshots, fraud risk score, and courier status.
 * Inputs: Validated checkout or POS payload.
 * Outputs: Indexed `OrderModel`.
 */

import mongoose, { Document, Schema } from 'mongoose';

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PACKED'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'RETURNED'
  | 'CANCELLED';

export type CityZone = 'INSIDE_DHAKA' | 'OUTSIDE_DHAKA';
export type PaymentMethod = 'COD' | 'PARTIAL_ADVANCE' | 'BKASH' | 'NAGAD' | 'SSLCOMMERZ' | 'CASH_POS';
export type CourierProvider = 'STEADFAST' | 'PATHAO' | 'REDX' | 'SHOWROOM' | 'UNASSIGNED';

export interface IOrderItem {
  productId: mongoose.Types.ObjectId;
  productName: string;
  slug: string;
  sku: string;
  sizeLabel: string;
  quantity: number;
  unitPrice: number; // BDT
  unitCogs: number; // BDT snapshot at time of order
  unitPackaging: number; // BDT snapshot at time of order
}

export interface IOrder extends Document {
  orderNumber: string;
  source: 'WEB' | 'F_COMMERCE' | 'POS' | 'MODERATOR';
  customer: {
    name: string;
    phone: string;
    email?: string;
    address: string;
    cityZone: CityZone;
  };
  items: IOrderItem[];
  pricing: {
    subtotal: number;
    bundleDiscount: number;
    promoDiscount: number;
    loyaltyRedeemed: number;
    shippingFee: number;
    advancePaid: number;
    codDue: number;
    grandTotal: number;
  };
  payment: {
    method: PaymentMethod;
    status: 'UNPAID' | 'PARTIAL' | 'PAID' | 'REFUNDED';
    transactionId?: string;
  };
  courier: {
    provider: CourierProvider;
    trackingCode?: string;
    consignmentId?: string;
    deliveryCharge: number;
    returnCharge: number;
    status: string;
  };
  fraudRisk: {
    score: number; // 0 to 100
    level: 'LOW' | 'MEDIUM' | 'HIGH';
    reasons: string[];
  };
  status: OrderStatus;
  moderatorId?: mongoose.Types.ObjectId;
  affiliateCode?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const OrderItemSchema = new Schema<IOrderItem>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    productName: { type: String, required: true },
    slug: { type: String, required: true },
    sku: { type: String, required: true },
    sizeLabel: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    unitCogs: { type: Number, required: true, min: 0 },
    unitPackaging: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const OrderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    source: {
      type: String,
      enum: ['WEB', 'F_COMMERCE', 'POS', 'MODERATOR'],
      default: 'WEB',
      index: true,
    },
    customer: {
      name: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true, index: true },
      email: { type: String, trim: true },
      address: { type: String, required: true, trim: true },
      cityZone: {
        type: String,
        enum: ['INSIDE_DHAKA', 'OUTSIDE_DHAKA'],
        default: 'INSIDE_DHAKA',
      },
    },
    items: { type: [OrderItemSchema], required: true },
    pricing: {
      subtotal: { type: Number, required: true, min: 0 },
      bundleDiscount: { type: Number, default: 0, min: 0 },
      promoDiscount: { type: Number, default: 0, min: 0 },
      loyaltyRedeemed: { type: Number, default: 0, min: 0 },
      shippingFee: { type: Number, default: 0, min: 0 },
      advancePaid: { type: Number, default: 0, min: 0 },
      codDue: { type: Number, default: 0, min: 0 },
      grandTotal: { type: Number, required: true, min: 0 },
    },
    payment: {
      method: {
        type: String,
        enum: ['COD', 'PARTIAL_ADVANCE', 'BKASH', 'NAGAD', 'SSLCOMMERZ', 'CASH_POS'],
        default: 'COD',
      },
      status: {
        type: String,
        enum: ['UNPAID', 'PARTIAL', 'PAID', 'REFUNDED'],
        default: 'UNPAID',
      },
      transactionId: { type: String },
    },
    courier: {
      provider: {
        type: String,
        enum: ['STEADFAST', 'PATHAO', 'REDX', 'SHOWROOM', 'UNASSIGNED'],
        default: 'UNASSIGNED',
      },
      trackingCode: { type: String, index: true },
      consignmentId: { type: String },
      deliveryCharge: { type: Number, default: 0, min: 0 },
      returnCharge: { type: Number, default: 0, min: 0 },
      status: { type: String, default: 'Not Dispatched' },
    },
    fraudRisk: {
      score: { type: Number, default: 10, min: 0, max: 100 },
      level: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH'], default: 'LOW' },
      reasons: { type: [String], default: [] },
    },
    status: {
      type: String,
      enum: ['PENDING', 'CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED', 'RETURNED', 'CANCELLED'],
      default: 'PENDING',
      index: true,
    },
    moderatorId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    affiliateCode: { type: String, uppercase: true, trim: true, index: true },
    notes: { type: String },
  },
  { timestamps: true }
);

OrderSchema.index({ createdAt: -1 });

export const OrderModel = mongoose.model<IOrder>('Order', OrderSchema);
