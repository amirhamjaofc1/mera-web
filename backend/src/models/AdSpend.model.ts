/**
 * @file AdSpend.model.ts
 * @description Daily/campaign advertising spend entries (Meta, TikTok, Google, Influencer fees) in BDT.
 */

import mongoose, { Document, Schema } from 'mongoose';

export interface IAdSpend extends Document {
  platform: 'META' | 'TIKTOK' | 'GOOGLE' | 'INFLUENCER_FEE';
  campaignName: string;
  amount: number; // BDT
  date: Date;
  notes?: string;
  createdAt: Date;
}

const AdSpendSchema = new Schema<IAdSpend>(
  {
    platform: {
      type: String,
      enum: ['META', 'TIKTOK', 'GOOGLE', 'INFLUENCER_FEE'],
      required: true,
      index: true,
    },
    campaignName: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0 },
    date: { type: Date, default: Date.now, index: true },
    notes: { type: String, trim: true },
  },
  { timestamps: true }
);

export const AdSpendModel = mongoose.model<IAdSpend>('AdSpend', AdSpendSchema);
