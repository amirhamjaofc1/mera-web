/**
 * @file LoyaltyTransaction.model.ts
 * @description Customer loyalty points & wallet ledger triggered on completed deliveries.
 */

import mongoose, { Document, Schema } from 'mongoose';

export interface ILoyaltyTransaction extends Document {
  userId?: mongoose.Types.ObjectId;
  phone: string;
  orderId?: mongoose.Types.ObjectId;
  type: 'EARNED' | 'REDEEMED' | 'ADJUSTMENT';
  points: number;
  description: string;
  createdAt: Date;
}

const LoyaltyTransactionSchema = new Schema<ILoyaltyTransaction>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    phone: { type: String, required: true, trim: true, index: true },
    orderId: { type: Schema.Types.ObjectId, ref: 'Order' },
    type: { type: String, enum: ['EARNED', 'REDEEMED', 'ADJUSTMENT'], required: true },
    points: { type: Number, required: true },
    description: { type: String, required: true },
  },
  { timestamps: true }
);

export const LoyaltyTransactionModel = mongoose.model<ILoyaltyTransaction>(
  'LoyaltyTransaction',
  LoyaltyTransactionSchema
);
