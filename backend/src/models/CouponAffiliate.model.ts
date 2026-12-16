/**
 * @file CouponAffiliate.model.ts
 * @description Influencer affiliate codes, promo discounts, and commission tracking.
 */

import mongoose, { Document, Schema } from 'mongoose';

export interface ICouponAffiliate extends Document {
  code: string;
  type: 'COUPON' | 'INFLUENCER';
  influencerName?: string;
  platform?: 'TIKTOK' | 'INSTAGRAM' | 'YOUTUBE' | 'OTHER';
  discountType: 'PERCENT' | 'FIXED';
  discountValue: number;
  commissionRatePercent: number;
  usageCount: number;
  totalRevenueGenerated: number;
  commissionOwed: number;
  commissionPaid: number;
  isActive: boolean;
  createdAt: Date;
}

const CouponAffiliateSchema = new Schema<ICouponAffiliate>(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    type: { type: String, enum: ['COUPON', 'INFLUENCER'], default: 'INFLUENCER' },
    influencerName: { type: String, trim: true },
    platform: {
      type: String,
      enum: ['TIKTOK', 'INSTAGRAM', 'YOUTUBE', 'OTHER'],
      default: 'TIKTOK',
    },
    discountType: { type: String, enum: ['PERCENT', 'FIXED'], default: 'PERCENT' },
    discountValue: { type: Number, required: true, min: 0 },
    commissionRatePercent: { type: Number, default: 10, min: 0, max: 50 },
    usageCount: { type: Number, default: 0, min: 0 },
    totalRevenueGenerated: { type: Number, default: 0, min: 0 },
    commissionOwed: { type: Number, default: 0, min: 0 },
    commissionPaid: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const CouponAffiliateModel = mongoose.model<ICouponAffiliate>(
  'CouponAffiliate',
  CouponAffiliateSchema
);
