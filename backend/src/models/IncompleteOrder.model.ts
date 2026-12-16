/**
 * @file IncompleteOrder.model.ts
 * @description Stores real-time debounced abandoned checkout leads (Name, Phone, Address, Cart)
 * so moderators can call and convert them into confirmed orders in 1 click.
 */

import mongoose, { Document, Schema } from 'mongoose';

export interface IIncompleteOrder extends Document {
  sessionId: string;
  name?: string;
  phone: string;
  address?: string;
  cityZone: 'INSIDE_DHAKA' | 'OUTSIDE_DHAKA';
  cartSnapshot: Array<{
    productId: string;
    productName: string;
    sku: string;
    sizeLabel: string;
    quantity: number;
    unitPrice: number;
  }>;
  estimatedTotal: number;
  status: 'ABANDONED' | 'CONTACTED' | 'CONVERTED' | 'DISMISSED';
  convertedOrderId?: mongoose.Types.ObjectId;
  lastTypedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const IncompleteOrderSchema = new Schema<IIncompleteOrder>(
  {
    sessionId: { type: String, required: true, unique: true, index: true },
    name: { type: String, trim: true },
    phone: { type: String, required: true, trim: true, index: true },
    address: { type: String, trim: true },
    cityZone: {
      type: String,
      enum: ['INSIDE_DHAKA', 'OUTSIDE_DHAKA'],
      default: 'INSIDE_DHAKA',
    },
    cartSnapshot: {
      type: [
        {
          productId: String,
          productName: String,
          sku: String,
          sizeLabel: String,
          quantity: Number,
          unitPrice: Number,
        },
      ],
      default: [],
    },
    estimatedTotal: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: ['ABANDONED', 'CONTACTED', 'CONVERTED', 'DISMISSED'],
      default: 'ABANDONED',
      index: true,
    },
    convertedOrderId: { type: Schema.Types.ObjectId, ref: 'Order' },
    lastTypedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const IncompleteOrderModel = mongoose.model<IIncompleteOrder>(
  'IncompleteOrder',
  IncompleteOrderSchema
);
