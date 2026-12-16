/**
 * @file erp.schema.ts
 * @description Zod schemas for Expenses, Ad Spend, Influencer Affiliates, Tracking Config, and Journal Posts.
 */

import { z } from 'zod';

export const createExpenseSchema = z.object({
  category: z.enum(['PACKAGING', 'RENT', 'SALARY', 'UTILITIES', 'MARKETING_CREATIVE', 'MISC']),
  description: z.string().min(2).max(200),
  amount: z.coerce.number().positive(),
  date: z.string().optional(),
});

export const createAdSpendSchema = z.object({
  platform: z.enum(['META', 'TIKTOK', 'GOOGLE', 'INFLUENCER_FEE']),
  campaignName: z.string().min(2).max(120),
  amount: z.coerce.number().positive(),
  date: z.string().optional(),
  notes: z.string().max(250).optional(),
});

export const createAffiliateSchema = z.object({
  code: z.string().min(3).max(30).toUpperCase(),
  type: z.enum(['COUPON', 'INFLUENCER']).default('INFLUENCER'),
  influencerName: z.string().min(2).max(80).optional(),
  platform: z.enum(['TIKTOK', 'INSTAGRAM', 'YOUTUBE', 'OTHER']).default('TIKTOK'),
  discountType: z.enum(['PERCENT', 'FIXED']).default('PERCENT'),
  discountValue: z.coerce.number().nonnegative(),
  commissionRatePercent: z.coerce.number().min(0).max(50).default(10),
});

export const updateTrackingConfigSchema = z.object({
  metaPixelId: z.string().max(100).optional(),
  metaCapiToken: z.string().max(300).optional(),
  tiktokPixelId: z.string().max(100).optional(),
  tiktokAccessToken: z.string().max(300).optional(),
  ga4MeasurementId: z.string().max(50).optional(),
  gtmContainerId: z.string().max(50).optional(),
  smsWebhookUrl: z.string().max(300).optional(),
  whatsappWebhookUrl: z.string().max(300).optional(),
});

export const createJournalPostSchema = z.object({
  title: z.string().min(5).max(160),
  slug: z.string().min(3).max(160),
  excerpt: z.string().min(10).max(320),
  quickAnswer: z.string().min(10).max(500),
  contentMarkdown: z.string().min(30),
  authorName: z.string().default('HOUSE OF MERA Editorial'),
  tags: z.array(z.string()).default([]),
  coverImage: z.string().url(),
  faqs: z.array(z.object({ question: z.string(), answer: z.string() })).default([]),
  isPublished: z.boolean().default(true),
});
