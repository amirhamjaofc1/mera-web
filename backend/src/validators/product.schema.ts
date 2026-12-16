/**
 * @file product.schema.ts
 * @description Zod validation schemas for product creation, updates, scent finder quiz, and reviews.
 */

import { z } from 'zod';

const variantSchema = z.object({
  sizeLabel: z.string().min(1),
  volumeMl: z.coerce.number().int().positive(),
  type: z.enum(['FULL_BOTTLE', 'DECANT', 'GIFT_SET']),
  sku: z.string().min(2),
  price: z.coerce.number().nonnegative(),
  compareAtPrice: z.coerce.number().nonnegative().optional(),
  cogs: z.coerce.number().nonnegative(),
  packagingCost: z.coerce.number().nonnegative().default(85),
  stock: z.coerce.number().int().nonnegative(),
  lowStockThreshold: z.coerce.number().int().nonnegative().default(5),
});

export const createProductSchema = z.object({
  name: z.string().min(2).max(120),
  slug: z.string().min(2).max(140),
  skuPrefix: z.string().min(2).max(30),
  subtitle: z.string().min(4).max(200),
  description: z.string().min(10),
  fragranceFamily: z.enum([
    'Royal Oud',
    'Amber & Musk',
    'Floral & Saffron',
    'Woody',
    'Fresh Citrus',
  ]),
  concentration: z.enum(['Extrait de Parfum', 'Eau de Parfum', 'Attar Oil']).default('Extrait de Parfum'),
  longevityHours: z.string().min(2),
  sillage: z.enum(['Intimate', 'Moderate', 'Strong', 'Enormous']).default('Strong'),
  occasions: z.array(z.string()).default([]),
  genderProfile: z.enum(['Unisex', 'Masculine', 'Feminine']).default('Unisex'),
  notes: z.object({
    top: z.array(z.string()).min(1),
    heart: z.array(z.string()).min(1),
    base: z.array(z.string()).min(1),
  }),
  variants: z.array(variantSchema).min(1),
  geoSummary: z.string().min(10),
  occasionVerdict: z.string().min(5),
  faqs: z
    .array(z.object({ question: z.string().min(5), answer: z.string().min(5) }))
    .default([]),
  images: z.array(z.string().url()).min(1),
  collections: z.array(z.string()).default([]),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export const updateProductSchema = createProductSchema.partial();

export const scentFinderSchema = z.object({
  fragranceFamily: z
    .enum(['Royal Oud', 'Amber & Musk', 'Floral & Saffron', 'Woody', 'Fresh Citrus'])
    .optional(),
  occasion: z.string().optional(),
  longevityPreference: z.enum(['8h+', '12h+', '24h+']).optional(),
  projection: z.enum(['Intimate', 'Moderate', 'Strong', 'Enormous']).optional(),
});

export const createReviewSchema = z.object({
  authorName: z.string().min(2).max(60),
  phone: z.string().optional(),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().min(3).max(120),
  comment: z.string().min(5).max(1000),
  photoUrl: z.string().url().optional().or(z.literal('')),
});
