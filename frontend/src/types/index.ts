/**
 * @file index.ts (Frontend Types)
 * @description Shared TypeScript interfaces for HOUSE OF MERA storefront, checkout, SEO/GEO, and ERP.
 */

export type FragranceFamily =
  | 'Royal Oud'
  | 'Amber & Musk'
  | 'Floral & Saffron'
  | 'Woody'
  | 'Fresh Citrus';

export type VariantType = 'FULL_BOTTLE' | 'DECANT' | 'GIFT_SET';

export interface ProductVariant {
  sizeLabel: string;
  volumeMl: number;
  type: VariantType;
  sku: string;
  price: number;
  compareAtPrice?: number;
  cogs?: number;
  packagingCost?: number;
  stock: number;
  lowStockThreshold?: number;
}

export interface ProductFaq {
  question: string;
  answer: string;
}

export interface Product {
  _id: string;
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
  variants: ProductVariant[];
  geoSummary: string;
  occasionVerdict: string;
  faqs: ProductFaq[];
  images: string[];
  collections: string[];
  ratingAvg: number;
  reviewCount: number;
  isFeatured: boolean;
}

export interface Review {
  _id: string;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  photoUrl?: string;
  isVerifiedPurchase: boolean;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  productName: string;
  slug: string;
  image: string;
  sku: string;
  sizeLabel: string;
  variantType: VariantType;
  volumeMl: number;
  unitPrice: number;
  quantity: number;
}

export interface OrderRecord {
  _id: string;
  orderNumber: string;
  source: 'WEB' | 'F_COMMERCE' | 'POS' | 'MODERATOR';
  customer: {
    name: string;
    phone: string;
    email?: string;
    address: string;
    cityZone: 'INSIDE_DHAKA' | 'OUTSIDE_DHAKA';
  };
  items: Array<{
    productId: string;
    productName: string;
    slug: string;
    sku: string;
    sizeLabel: string;
    quantity: number;
    unitPrice: number;
  }>;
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
    method: string;
    status: string;
    transactionId?: string;
  };
  courier: {
    provider: string;
    trackingCode?: string;
    consignmentId?: string;
    deliveryCharge: number;
    returnCharge: number;
    status: string;
  };
  fraudRisk: {
    score: number;
    level: 'LOW' | 'MEDIUM' | 'HIGH';
    reasons: string[];
  };
  status: string;
  affiliateCode?: string;
  createdAt: string;
}

export interface JournalPost {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  quickAnswer: string;
  contentMarkdown: string;
  authorName: string;
  tags: string[];
  coverImage: string;
  faqs: Array<{ question: string; answer: string }>;
  publishedAt: string;
}

export interface UserSession {
  id: string;
  name: string;
  email: string;
  role: 'SUPER_ADMIN' | 'MODERATOR' | 'ACCOUNTANT' | 'WAREHOUSE' | 'CUSTOMER';
  permissions?: string[];
  loyaltyPoints?: number;
}
