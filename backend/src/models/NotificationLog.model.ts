/**
 * @file NotificationLog.model.ts
 * @description Tracks SMS & WhatsApp retention webhook dispatches (Order Confirmed, Shipped, Delivered, 30-day Refill).
 */

import mongoose, { Document, Schema } from 'mongoose';

export interface INotificationLog extends Document {
  orderId?: mongoose.Types.ObjectId;
  phone: string;
  channel: 'SMS' | 'WHATSAPP';
  event: 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'REFILL_REMINDER';
  status: 'SENT' | 'SANDBOX_LOGGED' | 'FAILED';
  message: string;
  createdAt: Date;
}

const NotificationLogSchema = new Schema<INotificationLog>(
  {
    orderId: { type: Schema.Types.ObjectId, ref: 'Order', index: true },
    phone: { type: String, required: true, index: true },
    channel: { type: String, enum: ['SMS', 'WHATSAPP'], required: true },
    event: {
      type: String,
      enum: ['CONFIRMED', 'SHIPPED', 'DELIVERED', 'REFILL_REMINDER'],
      required: true,
    },
    status: { type: String, enum: ['SENT', 'SANDBOX_LOGGED', 'FAILED'], default: 'SANDBOX_LOGGED' },
    message: { type: String, required: true },
  },
  { timestamps: true }
);

export const NotificationLogModel = mongoose.model<INotificationLog>(
  'NotificationLog',
  NotificationLogSchema
);
