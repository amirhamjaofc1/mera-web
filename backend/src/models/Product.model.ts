/**
 * @file Product.model.ts
 * @description Mongoose schema for HOUSE OF MERA luxury perfumes, attar roll-ons, decants,
 * and royal gift sets. Includes Fragrance Pyramid notes, BDT pricing, COGS/packaging cost,
 * per-variant stock, GEO structured summary, and product FAQs.
 * Inputs: Product creation/update payloads.
 * Outputs: Indexed `ProductModel`.
 */

import mongoose, { Document, Schema } from 'mongoose';

export type FragranceFamily =
  | 'Royal Oud'
  | 'Amber & Musk'
  | 'Floral & Saffron'
  | 'Woody'
  | 'Fresh Citrus';

export type VariantType = 'FULL_BOTTLE' | 'DECANT' | 'GIFT_SET';

export interface IProductVariant {
  sizeLabel: string;
  volumeMl: number;
  type: VariantType;
  sku: string;
  price: number; // BDT
  compareAtPrice?: number; // BDT
  cogs: number; // BDT
  packagingCost: number; // BDT
  stock: number;
  lowStockThreshold: number;
}

export interface IProductFaq {
  question: string;
  answer: string;
}

export interface IProduct extends Document {
  name: string;
  slug: string;
  skuPrefix: string;
  subtitle: string;
  description: string;
  fragranceFamily: FragranceFamily;
  concentration: 'Extrait de Parfum' | 'Eau de Parfum' | 'Attar Oil';
  longevityHours: string;
  sillage: 'Intimate' | 'Moderate' | 'Strong' | 'Enormous';
  occasions: string[];
  genderProfile: 'Unisex' | 'Masculine' | 'Feminine';
  notes: {
    top: string[];
    heart: string[];
    base: string[];
  };
  variants: IProductVariant[];
  geoSummary: string;
  occasionVerdict: string;
  faqs: IProductFaq[];
  images: string[];
  collections: string[];
  ratingAvg: number;
  reviewCount: number;
  isFeatured: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProductVariantSchema = new Schema<IProductVariant>(
  {
    sizeLabel: { type: String, required: true, trim: true },
    volumeMl: { type: Number, required: true, min: 1 },
    type: {
      type: String,
      enum: ['FULL_BOTTLE', 'DECANT', 'GIFT_SET'],
      required: true,
    },
    sku: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, min: 0 },
    cogs: { type: Number, required: true, min: 0 },
    packagingCost: { type: Number, required: true, min: 0, default: 85 },
    stock: { type: Number, required: true, min: 0, default: 0 },
    lowStockThreshold: { type: Number, default: 5, min: 0 },
  },
  { _id: false }
);

const ProductSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    skuPrefix: { type: String, required: true, trim: true },
    subtitle: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    fragranceFamily: {
      type: String,
      enum: ['Royal Oud', 'Amber & Musk', 'Floral & Saffron', 'Woody', 'Fresh Citrus'],
      required: true,
      index: true,
    },
    concentration: {
      type: String,
      enum: ['Extrait de Parfum', 'Eau de Parfum', 'Attar Oil'],
      default: 'Extrait de Parfum',
    },
    longevityHours: { type: String, required: true, default: '12-18 Hours' },
    sillage: {
      type: String,
      enum: ['Intimate', 'Moderate', 'Strong', 'Enormous'],
      default: 'Strong',
    },
    occasions: { type: [String], default: [], index: true },
    genderProfile: {
      type: String,
      enum: ['Unisex', 'Masculine', 'Feminine'],
      default: 'Unisex',
    },
    notes: {
      top: { type: [String], default: [] },
      heart: { type: [String], default: [] },
      base: { type: [String], default: [] },
    },
    variants: { type: [ProductVariantSchema], required: true },
    geoSummary: { type: String, required: true },
    occasionVerdict: { type: String, required: true },
    faqs: {
      type: [{ question: String, answer: String }],
      default: [],
    },
    images: { type: [String], default: [] },
    collections: { type: [String], default: [], index: true },
    ratingAvg: { type: Number, default: 4.9, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    isFeatured: { type: Boolean, default: false, index: true },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

ProductSchema.index({ name: 'text', subtitle: 'text', description: 'text' });

export const ProductModel = mongoose.model<IProduct>('Product', ProductSchema);
