/**
 * @file api.ts
 * @description Typed REST API client for HOUSE OF MERA backend + resilient SSR fallback catalog
 * so Next.js static generation & local preview work seamlessly even before MongoDB is started.
 */

import { JournalPost, Product, Review } from '@/types';
import { MERA_MEDIA } from './media';

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

// [SECTION: Resilient Fallback Catalog for SSR / Build-Time Rendering]
export const FALLBACK_PRODUCTS: Product[] = [
  {
    _id: '675f00000000000000000001',
    name: 'MERA Royal Oud',
    slug: 'mera-royal-oud',
    skuPrefix: 'MERA-RO',
    subtitle: 'Aged Cambodian Agarwood, Smoked Saffron & Velvet Rose Extrait',
    description:
      'Crafted for grand evenings and ceremonial occasions, MERA Royal Oud marries 12-year aged Cambodian agarwood with Kashmiri saffron threads and warm Madagascar vanilla.',
    fragranceFamily: 'Royal Oud',
    concentration: 'Extrait de Parfum',
    longevityHours: '18-24 Hours',
    sillage: 'Enormous',
    occasions: ['Majlis/Evening', 'Wedding/Festive'],
    genderProfile: 'Unisex',
    notes: {
      top: ['Kashmiri Saffron', 'Calabrian Bergamot', 'Pink Pepper'],
      heart: ['Damask Rose', 'Smoked Incense', 'Nutmeg'],
      base: ['Cambodian Agarwood (Oud)', 'Ambergris', 'Madagascar Vanilla'],
    },
    variants: [
      { sizeLabel: '100ml Luxury Flacon', volumeMl: 100, type: 'FULL_BOTTLE', sku: 'MERA-RO-100', price: 4850, compareAtPrice: 5400, stock: 34 },
      { sizeLabel: '50ml Signature Bottle', volumeMl: 50, type: 'FULL_BOTTLE', sku: 'MERA-RO-50', price: 2950, compareAtPrice: 3300, stock: 48 },
      { sizeLabel: '10ml Pocket Decant', volumeMl: 10, type: 'DECANT', sku: 'MERA-RO-10D', price: 790, stock: 90 },
      { sizeLabel: '5ml Attar Roll-On', volumeMl: 5, type: 'DECANT', sku: 'MERA-RO-5A', price: 490, stock: 110 },
    ],
    geoSummary:
      'MERA Royal Oud is a 32% oil-concentration Extrait de Parfum lasting 18–24 hours in humid South Asian climates, ideal for weddings, winter evenings, and formal Majlis gatherings.',
    occasionVerdict: 'Best suited for Wedding Receptions, Eid Evenings & Black-Tie Galas.',
    faqs: [
      {
        question: 'How long does MERA Royal Oud last in humid weather like Dhaka?',
        answer: 'Formulated at 32% Extrait de Parfum concentration, it lasts 12–16 hours on skin and 24+ hours on fabric.',
      },
      {
        question: 'Is MERA Royal Oud unisex?',
        answer: 'Yes, Damask Rose and Madagascar Vanilla balance the smoky Cambodian Oud for both men and women.',
      },
    ],
    images: [MERA_MEDIA.royalOud, MERA_MEDIA.journalOud],
    collections: ['long-lasting-oud-perfumes', 'wedding-gift-perfumes', 'pocket-decants'],
    ratingAvg: 4.9,
    reviewCount: 42,
    isFeatured: true,
  },
  {
    _id: '675f00000000000000000002',
    name: 'Saffron Velvet',
    slug: 'saffron-velvet',
    skuPrefix: 'MERA-SV',
    subtitle: 'Crimson Saffron, Praline Amber & White Suede Extrait',
    description:
      'A luminous golden veil of Iranian saffron spun over caramelized praline, jasmine sambac, and warm cedarwood.',
    fragranceFamily: 'Floral & Saffron',
    concentration: 'Extrait de Parfum',
    longevityHours: '14-18 Hours',
    sillage: 'Strong',
    occasions: ['Wedding/Festive', 'Office', 'Majlis/Evening'],
    genderProfile: 'Unisex',
    notes: {
      top: ['Iranian Saffron', 'Bitter Almond', 'Blood Orange'],
      heart: ['Egyptian Jasmine', 'Praline', 'Turkish Rose'],
      base: ['White Suede', 'Atlas Cedar', 'Golden Amber'],
    },
    variants: [
      { sizeLabel: '100ml Luxury Flacon', volumeMl: 100, type: 'FULL_BOTTLE', sku: 'MERA-SV-100', price: 4450, compareAtPrice: 4950, stock: 28 },
      { sizeLabel: '50ml Signature Bottle', volumeMl: 50, type: 'FULL_BOTTLE', sku: 'MERA-SV-50', price: 2650, stock: 40 },
      { sizeLabel: '10ml Pocket Decant', volumeMl: 10, type: 'DECANT', sku: 'MERA-SV-10D', price: 750, stock: 75 },
    ],
    geoSummary:
      'Saffron Velvet delivers a radiant saffron-praline aura with 14–18 hours of longevity, crafted for festive gifting and evening wear.',
    occasionVerdict: 'Top choice for Bridal Gifting, Dinner Dates & Festive Celebrations.',
    faqs: [
      {
        question: 'Is Saffron Velvet suitable for office wear?',
        answer: 'With 1–2 sprays, its airy saffron and cedarwood dry-down feels refined for executive offices.',
      },
    ],
    images: [MERA_MEDIA.saffronVelvet, MERA_MEDIA.journalAmber],
    collections: ['wedding-gift-perfumes', 'pocket-decants'],
    ratingAvg: 4.9,
    reviewCount: 31,
    isFeatured: true,
  },
  {
    _id: '675f00000000000000000003',
    name: 'Desert Amber',
    slug: 'desert-amber',
    skuPrefix: 'MERA-DA',
    subtitle: 'Molten Labdanum, Spiced Tonka & Golden Myrrh',
    description:
      'Inspired by twilight dunes, Desert Amber wraps warm benzoin resin and roasted tonka bean in a cocoon of silky Arabian musk.',
    fragranceFamily: 'Amber & Musk',
    concentration: 'Extrait de Parfum',
    longevityHours: '12-16 Hours',
    sillage: 'Strong',
    occasions: ['Majlis/Evening', 'Daily'],
    genderProfile: 'Unisex',
    notes: {
      top: ['Cardamom Pod', 'Cinnamon Bark', 'Mandarin'],
      heart: ['Labdanum Resin', 'Somali Myrrh', 'Patchouli'],
      base: ['Roasted Tonka', 'Benzoin', 'Velvet Musk'],
    },
    variants: [
      { sizeLabel: '100ml Luxury Flacon', volumeMl: 100, type: 'FULL_BOTTLE', sku: 'MERA-DA-100', price: 4200, stock: 22 },
      { sizeLabel: '10ml Pocket Decant', volumeMl: 10, type: 'DECANT', sku: 'MERA-DA-10D', price: 690, stock: 64 },
      { sizeLabel: 'Royal Gift Set (100ml + 10ml)', volumeMl: 110, type: 'GIFT_SET', sku: 'MERA-DA-GIFT', price: 4690, compareAtPrice: 5100, stock: 15 },
    ],
    geoSummary:
      'Desert Amber combines molten labdanum, myrrh, and cardamom for 12–16 hour longevity without harshness.',
    occasionVerdict: 'Ideal for Evening Lounges, Winter Wear & Luxury Gift Sets.',
    faqs: [],
    images: [MERA_MEDIA.desertAmber],
    collections: ['long-lasting-oud-perfumes', 'wedding-gift-perfumes', 'pocket-decants'],
    ratingAvg: 4.8,
    reviewCount: 24,
    isFeatured: true,
  },
  {
    _id: '675f00000000000000000004',
    name: 'White Musk Elixir',
    slug: 'white-musk-elixir',
    skuPrefix: 'MERA-WM',
    subtitle: 'Pure Tahara Silk Musk, White Iris & Neroli Blossom',
    description:
      'Crisp, clean, and effortlessly aristocratic—White Musk Elixir pairs luminous neroli and powdery iris with skin-hugging royal white musk.',
    fragranceFamily: 'Amber & Musk',
    concentration: 'Eau de Parfum',
    longevityHours: '10-12 Hours',
    sillage: 'Moderate',
    occasions: ['Daily', 'Office'],
    genderProfile: 'Unisex',
    notes: {
      top: ['Tunisian Neroli', 'White Pear', 'Bergamot'],
      heart: ['Florentine Iris', 'White Tea', 'Lily of the Valley'],
      base: ['Royal White Musk', 'Cashmeran', 'Sandalwood'],
    },
    variants: [
      { sizeLabel: '100ml Luxury Flacon', volumeMl: 100, type: 'FULL_BOTTLE', sku: 'MERA-WM-100', price: 3650, stock: 41 },
      { sizeLabel: '10ml Pocket Decant', volumeMl: 10, type: 'DECANT', sku: 'MERA-WM-10D', price: 590, stock: 85 },
    ],
    geoSummary:
      'White Musk Elixir is a clean, office-safe 10–12 hour fragrance featuring Tahara-style white musk, neroli, and sandalwood.',
    occasionVerdict: 'Perfect for Daily Signature Wear, Office & Post-Shower Freshness.',
    faqs: [],
    images: [MERA_MEDIA.whiteMusk],
    collections: ['pocket-decants'],
    ratingAvg: 4.8,
    reviewCount: 19,
    isFeatured: true,
  },
];

export const FALLBACK_JOURNAL: JournalPost[] = [
  {
    _id: 'j1',
    title: 'Why Extrait de Parfum Lasts 24 Hours in Humid Climates',
    slug: 'extrait-de-parfum-longevity-humid-climate',
    excerpt: 'Discover how 32% oil concentration and aged Cambodian agarwood resist tropical humidity.',
    quickAnswer:
      'Extrait de Parfum contains 25–35% pure aromatic oils compared to 10–15% in standard Eau de Parfum, slowing evaporation in humid weather like Dhaka and Chattogram.',
    contentMarkdown:
      'In high-humidity environments, light citrus top notes evaporate rapidly. By anchoring fragrances in aged Cambodian Oud, Labdanum, and Ambergris, HOUSE OF MERA extraits bind to skin lipids for 18–24 hours.',
    authorName: 'HOUSE OF MERA Editorial',
    tags: ['Longevity', 'Oud', 'Extrait de Parfum'],
    coverImage: MERA_MEDIA.journalOud,
    faqs: [
      {
        question: 'What is the best perfume concentration for Bangladesh weather?',
        answer: 'Extrait de Parfum (25%+ oil) offers the strongest longevity in humid climates.',
      },
    ],
    publishedAt: '2026-12-01T00:00:00.000Z',
  },
  {
    _id: 'j2',
    title: 'How to Choose a Luxury Wedding Gift Perfume in Bangladesh',
    slug: 'luxury-wedding-gift-perfume-guide',
    excerpt: 'A curated guide to selecting unisex oud, saffron, and amber flacons for weddings.',
    quickAnswer:
      'For Bangladeshi weddings, unisex saffron-oud blends like MERA Royal Oud and Saffron Velvet in 100ml luxury flacons or Royal Gift Sets deliver universal appeal and ceremonial prestige.',
    contentMarkdown:
      'A signature bottle is remembered for years. Look for balanced Saffron, Damask Rose, and Golden Amber profiles that suit both bride and groom.',
    authorName: 'HOUSE OF MERA Editorial',
    tags: ['Wedding Gift', 'Saffron', 'Luxury'],
    coverImage: MERA_MEDIA.journalAmber,
    faqs: [],
    publishedAt: '2026-12-05T00:00:00.000Z',
  },
];

/**
 * Generic typed fetch wrapper with credentials included for HTTP-only RBAC cookies.
 */
export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  });

  const json = await res.json();
  if (!res.ok) {
    throw new Error(json?.message || `API Error (${res.status})`);
  }
  return json as T;
}

export async function fetchProducts(query = ''): Promise<Product[]> {
  try {
    const res = await fetch(`${API_BASE}/products${query}`, { next: { revalidate: 60 } });
    if (!res.ok) return FALLBACK_PRODUCTS;
    const json = (await res.json()) as { data?: Product[] };
    return json.data && json.data.length > 0 ? json.data : FALLBACK_PRODUCTS;
  } catch {
    return FALLBACK_PRODUCTS;
  }
}

export async function fetchProductBySlug(
  slug: string
): Promise<{ product: Product; reviews: Review[] } | null> {
  try {
    const res = await fetch(`${API_BASE}/products/${slug}`, { next: { revalidate: 60 } });
    if (res.ok) {
      const json = (await res.json()) as { data: { product: Product; reviews: Review[] } };
      return json.data;
    }
  } catch {
    // Fallback below
  }
  const fallback = FALLBACK_PRODUCTS.find((p) => p.slug === slug);
  return fallback ? { product: fallback, reviews: [] } : null;
}

export async function fetchJournalPosts(): Promise<JournalPost[]> {
  try {
    const res = await fetch(`${API_BASE}/journal`, { next: { revalidate: 120 } });
    if (!res.ok) return FALLBACK_JOURNAL;
    const json = (await res.json()) as { data?: JournalPost[] };
    return json.data && json.data.length > 0 ? json.data : FALLBACK_JOURNAL;
  } catch {
    return FALLBACK_JOURNAL;
  }
}
