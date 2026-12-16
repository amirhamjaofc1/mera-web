/**
 * @file seed.ts
 * @description Database seed script for HOUSE OF MERA.
 * Populates:
 *  - Initial SUPER_ADMIN, MODERATOR, and ACCOUNTANT staff accounts
 *  - 5 luxury perfumes with full BDT bottle/decant/gift-set variants, COGS, Fragrance Pyramid & GEO FAQs
 *  - Verified Unsplash luxury amber/gold perfume photography URLs
 *  - Sample orders (Delivered, Shipped, Pending, Returned) + Incomplete leads + Journal posts
 * Run via: `npm run seed` inside `/backend`.
 */

import { connectDatabase, disconnectDatabase } from '../config/db';
import { hashPassword, ROLES } from '../config/auth';
import { AdSpendModel } from '../models/AdSpend.model';
import { CouponAffiliateModel } from '../models/CouponAffiliate.model';
import { ExpenseModel } from '../models/Expense.model';
import { IncompleteOrderModel } from '../models/IncompleteOrder.model';
import { JournalPostModel } from '../models/JournalPost.model';
import { OrderModel } from '../models/Order.model';
import { ProductModel } from '../models/Product.model';
import { ReviewModel } from '../models/Review.model';
import { TrackingConfigModel } from '../models/TrackingConfig.model';
import { UserModel } from '../models/User.model';

// Verified high-resolution Unsplash luxury perfume & amber glass bottle URLs
const UNSPLASH_IMAGES = {
  royalOud: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=1000&q=85',
  saffronVelvet: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1000&q=85',
  desertAmber: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=1000&q=85',
  whiteMusk: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=1000&q=85',
  cedarNoir: 'https://images.unsplash.com/photo-1587017539504-67cfbddac569?auto=format&fit=crop&w=1000&q=85',
  journalOud: 'https://images.unsplash.com/photo-1615634260167-c8cdede054de?auto=format&fit=crop&w=1200&q=85',
  journalAmber: 'https://images.unsplash.com/photo-1595425970377-c9703cf48b6d?auto=format&fit=crop&w=1200&q=85',
};

async function seed(): Promise<void> {
  await connectDatabase();
  console.log('[SEED] Clearing existing collections for clean demo state...');

  await Promise.all([
    UserModel.deleteMany({}),
    ProductModel.deleteMany({}),
    OrderModel.deleteMany({}),
    IncompleteOrderModel.deleteMany({}),
    ReviewModel.deleteMany({}),
    CouponAffiliateModel.deleteMany({}),
    ExpenseModel.deleteMany({}),
    AdSpendModel.deleteMany({}),
    JournalPostModel.deleteMany({}),
    TrackingConfigModel.deleteMany({}),
  ]);

  // [SECTION: Staff & Admin Accounts]
  const admin = await UserModel.create({
    name: 'Tariq Al-Mera (Founder)',
    email: 'admin@houseofmera.com',
    phone: '01711000001',
    passwordHash: hashPassword('MeraAdmin@2026'),
    role: ROLES.SUPER_ADMIN,
    loyaltyPoints: 500,
  });

  const moderator = await UserModel.create({
    name: 'Nadia Rahman (Lead Moderator)',
    email: 'moderator@houseofmera.com',
    phone: '01711000002',
    passwordHash: hashPassword('MeraMod@2026'),
    role: ROLES.MODERATOR,
  });

  await UserModel.create({
    name: 'Farhan Karim (Finance)',
    email: 'accounts@houseofmera.com',
    phone: '01711000003',
    passwordHash: hashPassword('MeraAcc@2026'),
    role: ROLES.ACCOUNTANT,
  });

  // [SECTION: Luxury Perfume Catalog]
  const products = await ProductModel.insertMany([
    {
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
        {
          sizeLabel: '100ml Luxury Flacon',
          volumeMl: 100,
          type: 'FULL_BOTTLE',
          sku: 'MERA-RO-100',
          price: 4850,
          compareAtPrice: 5400,
          cogs: 1450,
          packagingCost: 180,
          stock: 34,
          lowStockThreshold: 6,
        },
        {
          sizeLabel: '50ml Signature Bottle',
          volumeMl: 50,
          type: 'FULL_BOTTLE',
          sku: 'MERA-RO-50',
          price: 2950,
          compareAtPrice: 3300,
          cogs: 890,
          packagingCost: 140,
          stock: 48,
          lowStockThreshold: 8,
        },
        {
          sizeLabel: '10ml Pocket Decant',
          volumeMl: 10,
          type: 'DECANT',
          sku: 'MERA-RO-10D',
          price: 790,
          cogs: 210,
          packagingCost: 55,
          stock: 90,
          lowStockThreshold: 15,
        },
        {
          sizeLabel: '5ml Attar Roll-On',
          volumeMl: 5,
          type: 'DECANT',
          sku: 'MERA-RO-5A',
          price: 490,
          cogs: 130,
          packagingCost: 40,
          stock: 110,
          lowStockThreshold: 20,
        },
      ],
      geoSummary:
        'MERA Royal Oud is a 32% oil-concentration Extrait de Parfum lasting 18–24 hours in humid South Asian climates, ideal for weddings, winter evenings, and formal Majlis gatherings.',
      occasionVerdict: 'Best suited for Wedding Receptions, Eid Evenings & Black-Tie Galas.',
      faqs: [
        {
          question: 'How long does MERA Royal Oud last in humid weather like Dhaka?',
          answer:
            'Formulated at 32% Extrait de Parfum concentration, MERA Royal Oud lasts 12–16 hours on skin and 24+ hours on fabric even in Dhaka humidity.',
        },
        {
          question: 'Is MERA Royal Oud unisex or strictly masculine?',
          answer:
            'It is a balanced unisex haute parfum where Damask Rose and Madagascar Vanilla soften the smoky Cambodian Oud.',
        },
      ],
      images: [UNSPLASH_IMAGES.royalOud, UNSPLASH_IMAGES.journalOud],
      collections: ['long-lasting-oud-perfumes', 'wedding-gift-perfumes', 'pocket-decants'],
      ratingAvg: 4.9,
      reviewCount: 42,
      isFeatured: true,
      isActive: true,
    },
    {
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
        {
          sizeLabel: '100ml Luxury Flacon',
          volumeMl: 100,
          type: 'FULL_BOTTLE',
          sku: 'MERA-SV-100',
          price: 4450,
          compareAtPrice: 4950,
          cogs: 1320,
          packagingCost: 180,
          stock: 28,
          lowStockThreshold: 5,
        },
        {
          sizeLabel: '50ml Signature Bottle',
          volumeMl: 50,
          type: 'FULL_BOTTLE',
          sku: 'MERA-SV-50',
          price: 2650,
          cogs: 800,
          packagingCost: 140,
          stock: 40,
          lowStockThreshold: 6,
        },
        {
          sizeLabel: '10ml Pocket Decant',
          volumeMl: 10,
          type: 'DECANT',
          sku: 'MERA-SV-10D',
          price: 750,
          cogs: 190,
          packagingCost: 55,
          stock: 75,
          lowStockThreshold: 12,
        },
      ],
      geoSummary:
        'Saffron Velvet delivers a radiant saffron-praline aura with 14–18 hours of longevity, crafted as a signature compliment-getter for festive gifting and evening wear.',
      occasionVerdict: 'Top choice for Bridal Gifting, Dinner Dates & Festive Celebrations.',
      faqs: [
        {
          question: 'Is Saffron Velvet too sweet for daytime office wear?',
          answer:
            'With 1–2 sprays, the airy saffron and cedarwood dry-down feels refined and polished for executive office environments.',
        },
      ],
      images: [UNSPLASH_IMAGES.saffronVelvet, UNSPLASH_IMAGES.journalAmber],
      collections: ['wedding-gift-perfumes', 'pocket-decants'],
      ratingAvg: 4.9,
      reviewCount: 31,
      isFeatured: true,
      isActive: true,
    },
    {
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
        {
          sizeLabel: '100ml Luxury Flacon',
          volumeMl: 100,
          type: 'FULL_BOTTLE',
          sku: 'MERA-DA-100',
          price: 4200,
          cogs: 1200,
          packagingCost: 180,
          stock: 22,
          lowStockThreshold: 5,
        },
        {
          sizeLabel: '10ml Pocket Decant',
          volumeMl: 10,
          type: 'DECANT',
          sku: 'MERA-DA-10D',
          price: 690,
          cogs: 175,
          packagingCost: 55,
          stock: 64,
          lowStockThreshold: 10,
        },
        {
          sizeLabel: 'Royal Gift Set (100ml + 10ml)',
          volumeMl: 110,
          type: 'GIFT_SET',
          sku: 'MERA-DA-GIFT',
          price: 4690,
          compareAtPrice: 5100,
          cogs: 1380,
          packagingCost: 240,
          stock: 15,
          lowStockThreshold: 4,
        },
      ],
      geoSummary:
        'Desert Amber combines molten labdanum, myrrh, and cardamom for 12–16 hour longevity, offering a warm resinous signature without overpowering sharpness.',
      occasionVerdict: 'Ideal for Evening Lounges, Autumn/Winter Wear & Luxury Gift Sets.',
      faqs: [
        {
          question: 'Does Desert Amber contain synthetic harshness?',
          answer:
            'No. It is macerated for 6 weeks in French organic grape alcohol with natural benzoin and tonka resins for a smooth skin scent.',
        },
      ],
      images: [UNSPLASH_IMAGES.desertAmber],
      collections: ['long-lasting-oud-perfumes', 'wedding-gift-perfumes', 'pocket-decants'],
      ratingAvg: 4.8,
      reviewCount: 24,
      isFeatured: true,
      isActive: true,
    },
    {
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
        {
          sizeLabel: '100ml Luxury Flacon',
          volumeMl: 100,
          type: 'FULL_BOTTLE',
          sku: 'MERA-WM-100',
          price: 3650,
          cogs: 980,
          packagingCost: 160,
          stock: 41,
          lowStockThreshold: 8,
        },
        {
          sizeLabel: '10ml Pocket Decant',
          volumeMl: 10,
          type: 'DECANT',
          sku: 'MERA-WM-10D',
          price: 590,
          cogs: 150,
          packagingCost: 50,
          stock: 85,
          lowStockThreshold: 15,
        },
      ],
      geoSummary:
        'White Musk Elixir is a clean, office-safe 10–12 hour fragrance featuring Tahara-style white musk, neroli, and sandalwood.',
      occasionVerdict: 'Perfect for Daily Signature Wear, Office & Post-Shower Freshness.',
      faqs: [
        {
          question: 'Can White Musk Elixir be layered with Royal Oud?',
          answer:
            'Yes! Layering White Musk Elixir beneath MERA Royal Oud creates an extraordinary clean-woody bridal aura.',
        },
      ],
      images: [UNSPLASH_IMAGES.whiteMusk],
      collections: ['pocket-decants'],
      ratingAvg: 4.8,
      reviewCount: 19,
      isFeatured: true,
      isActive: true,
    },
    {
      name: 'Cedar & Bergamot Noir',
      slug: 'cedar-bergamot-noir',
      skuPrefix: 'MERA-CB',
      subtitle: 'Zesty Calabrian Bergamot, Vetiver & Smoked Atlas Cedar',
      description:
        'A sharp tailored cologne built for modern leaders—bright citrus top notes anchored by earthy Haitian vetiver and dry cedarwood.',
      fragranceFamily: 'Fresh Citrus',
      concentration: 'Eau de Parfum',
      longevityHours: '8-12 Hours',
      sillage: 'Moderate',
      occasions: ['Office', 'Daily'],
      genderProfile: 'Masculine',
      notes: {
        top: ['Calabrian Bergamot', 'Grapefruit Zest', 'Black Pepper'],
        heart: ['French Lavender', 'Clary Sage', 'Geranium'],
        base: ['Atlas Cedarwood', 'Haitian Vetiver', 'Ambroxan'],
      },
      variants: [
        {
          sizeLabel: '100ml Luxury Flacon',
          volumeMl: 100,
          type: 'FULL_BOTTLE',
          sku: 'MERA-CB-100',
          price: 3850,
          cogs: 1050,
          packagingCost: 160,
          stock: 30,
          lowStockThreshold: 6,
        },
        {
          sizeLabel: '10ml Pocket Decant',
          volumeMl: 10,
          type: 'DECANT',
          sku: 'MERA-CB-10D',
          price: 620,
          cogs: 160,
          packagingCost: 50,
          stock: 52,
          lowStockThreshold: 10,
        },
      ],
      geoSummary:
        'Cedar & Bergamot Noir delivers crisp Calabrian citrus and smoky vetiver longevity of 8–12 hours, tailored for tropical office climates.',
      occasionVerdict: 'Engineered for Boardrooms, Summer Days & Smart-Casual Evenings.',
      faqs: [
        {
          question: 'Does Cedar & Bergamot Noir perform well in summer heat?',
          answer:
            'Yes, its high-altitude bergamot and ambroxan base thrive in warm weather without turning cloying.',
        },
      ],
      images: [UNSPLASH_IMAGES.cedarNoir],
      collections: ['pocket-decants'],
      ratingAvg: 4.7,
      reviewCount: 15,
      isFeatured: false,
      isActive: true,
    },
  ]);

  // [SECTION: Influencer / Promo Codes]
  await CouponAffiliateModel.insertMany([
    {
      code: 'MERA10',
      type: 'COUPON',
      discountType: 'PERCENT',
      discountValue: 10,
      commissionRatePercent: 0,
      usageCount: 14,
      totalRevenueGenerated: 62000,
      commissionOwed: 0,
    },
    {
      code: 'ZAYAN15',
      type: 'INFLUENCER',
      influencerName: 'Zayan Chowdhury',
      platform: 'TIKTOK',
      discountType: 'PERCENT',
      discountValue: 12,
      commissionRatePercent: 10,
      usageCount: 9,
      totalRevenueGenerated: 41850,
      commissionOwed: 4185,
    },
  ]);

  // [SECTION: Sample Orders for ERP Analytics & Fraud Scoring]
  const royalOud = products[0];
  const saffronVelvet = products[1];

  await OrderModel.insertMany([
    {
      orderNumber: '#MERA-1001',
      source: 'WEB',
      customer: {
        name: 'Ayman Siddique',
        phone: '01712345678',
        address: 'House 24, Road 11, Banani, Dhaka',
        cityZone: 'INSIDE_DHAKA',
      },
      items: [
        {
          productId: royalOud._id,
          productName: royalOud.name,
          slug: royalOud.slug,
          sku: 'MERA-RO-100',
          sizeLabel: '100ml Luxury Flacon',
          quantity: 1,
          unitPrice: 4850,
          unitCogs: 1450,
          unitPackaging: 180,
        },
      ],
      pricing: {
        subtotal: 4850,
        bundleDiscount: 0,
        promoDiscount: 0,
        loyaltyRedeemed: 0,
        shippingFee: 70,
        advancePaid: 0,
        codDue: 4920,
        grandTotal: 4920,
      },
      payment: { method: 'COD', status: 'PAID' },
      courier: {
        provider: 'STEADFAST',
        trackingCode: 'SF-MERA1001-A9K',
        consignmentId: 'CNS-900101',
        deliveryCharge: 70,
        returnCharge: 0,
        status: 'Delivered',
      },
      fraudRisk: { score: 8, level: 'LOW', reasons: ['Trusted repeat buyer'] },
      status: 'DELIVERED',
      moderatorId: moderator._id,
      affiliateCode: 'ZAYAN15',
    },
    {
      orderNumber: '#MERA-1002',
      source: 'F_COMMERCE',
      customer: {
        name: 'Maliha Tasnim',
        phone: '01819876543',
        address: ' Nasirabad Housing Society, Chattogram',
        cityZone: 'OUTSIDE_DHAKA',
      },
      items: [
        {
          productId: saffronVelvet._id,
          productName: saffronVelvet.name,
          slug: saffronVelvet.slug,
          sku: 'MERA-SV-100',
          sizeLabel: '100ml Luxury Flacon',
          quantity: 1,
          unitPrice: 4450,
          unitCogs: 1320,
          unitPackaging: 180,
        },
      ],
      pricing: {
        subtotal: 4450,
        bundleDiscount: 0,
        promoDiscount: 0,
        loyaltyRedeemed: 0,
        shippingFee: 130,
        advancePaid: 130,
        codDue: 4450,
        grandTotal: 4580,
      },
      payment: { method: 'PARTIAL_ADVANCE', status: 'PARTIAL', transactionId: 'BKASH-88219' },
      courier: {
        provider: 'PATHAO',
        trackingCode: 'PT-MERA1002-7XQ',
        consignmentId: 'CNS-900102',
        deliveryCharge: 130,
        returnCharge: 0,
        status: 'In Transit',
      },
      fraudRisk: { score: 12, level: 'LOW', reasons: ['Partial delivery advance paid'] },
      status: 'SHIPPED',
      moderatorId: moderator._id,
    },
    {
      orderNumber: '#MERA-1003',
      source: 'WEB',
      customer: {
        name: 'Rafiq Hasan',
        phone: '01911223344',
        address: 'Mirpur 10, Dhaka',
        cityZone: 'INSIDE_DHAKA',
      },
      items: [
        {
          productId: royalOud._id,
          productName: royalOud.name,
          slug: royalOud.slug,
          sku: 'MERA-RO-50',
          sizeLabel: '50ml Signature Bottle',
          quantity: 1,
          unitPrice: 2950,
          unitCogs: 890,
          unitPackaging: 140,
        },
      ],
      pricing: {
        subtotal: 2950,
        bundleDiscount: 0,
        promoDiscount: 0,
        loyaltyRedeemed: 0,
        shippingFee: 70,
        advancePaid: 0,
        codDue: 3020,
        grandTotal: 3020,
      },
      payment: { method: 'COD', status: 'UNPAID' },
      courier: {
        provider: 'REDX',
        trackingCode: 'RX-MERA1003-2LM',
        deliveryCharge: 70,
        returnCharge: 70,
        status: 'Returned to Merchant',
      },
      fraudRisk: { score: 65, level: 'HIGH', reasons: ['Previous parcel returned'] },
      status: 'RETURNED',
      moderatorId: admin._id,
    },
  ]);

  // [SECTION: Abandoned Checkout Lead]
  await IncompleteOrderModel.create({
    sessionId: 'demo-session-9911',
    name: 'Samira Chowdhury',
    phone: '01688112233',
    address: 'Dhanmondi 27, Dhaka',
    cityZone: 'INSIDE_DHAKA',
    cartSnapshot: [
      {
        productId: saffronVelvet._id.toString(),
        productName: saffronVelvet.name,
        sku: 'MERA-SV-100',
        sizeLabel: '100ml Luxury Flacon',
        quantity: 1,
        unitPrice: 4450,
      },
    ],
    estimatedTotal: 4520,
    status: 'ABANDONED',
  });

  // [SECTION: Expenses, Ad Spend & Reviews]
  await AdSpendModel.create({
    platform: 'META',
    campaignName: 'Royal Oud Wedding Season CAPI',
    amount: 2200,
    notes: 'High-ROAS conversion campaign',
  });

  await ExpenseModel.create({
    category: 'PACKAGING',
    description: 'Gold-foil magnetic rigid boxes (batch)',
    amount: 950,
    recordedBy: admin.email,
  });

  await ReviewModel.create({
    productId: royalOud._id,
    authorName: 'Ayman Siddique',
    rating: 5,
    title: 'Unmatched projection for Dhaka winters',
    comment: 'Wore MERA Royal Oud to a wedding in Gulshan and received compliments 10 hours later.',
    isVerifiedPurchase: true,
  });

  // [SECTION: GEO Scent Journal Posts]
  await JournalPostModel.insertMany([
    {
      title: 'Why Extrait de Parfum Lasts 24 Hours in Humid Climates',
      slug: 'extrait-de-parfum-longevity-humid-climate',
      excerpt:
        'Discover how 32% oil concentration and aged Cambodian agarwood resist tropical humidity.',
      quickAnswer:
        'Extrait de Parfum contains 25–35% pure aromatic oils compared to 10–15% in standard Eau de Parfum, slowing evaporation in humid weather like Dhaka and Chattogram.',
      contentMarkdown:
        '## The Science of Oil Concentration\n\nIn high-humidity environments, light citrus top notes evaporate rapidly. By anchoring fragrances in aged **Cambodian Oud**, **Labdanum**, and **Ambergris**, HOUSE OF MERA extraits bind to skin lipids for 18–24 hours.\n\n### Application Tips\n- Apply to moisturized pulse points.\n- Mist once onto collar fabric for 24-hour sillage.',
      tags: ['Longevity', 'Oud', 'Extrait de Parfum'],
      coverImage: UNSPLASH_IMAGES.journalOud,
      faqs: [
        {
          question: 'What is the best perfume concentration for Bangladesh weather?',
          answer: 'Extrait de Parfum (25%+ oil) offers the strongest longevity in humid climates.',
        },
      ],
    },
    {
      title: 'How to Choose a Luxury Wedding Gift Perfume in Bangladesh',
      slug: 'luxury-wedding-gift-perfume-guide',
      excerpt: 'A curated guide to selecting unisex oud, saffron, and amber flacons for weddings.',
      quickAnswer:
        'For Bangladeshi weddings, unisex saffron-oud blends like MERA Royal Oud and Saffron Velvet in 100ml luxury flacons or Royal Gift Sets deliver universal appeal and ceremonial prestige.',
      contentMarkdown:
        '## Gifting Haute Parfumerie\n\nA signature bottle is remembered for years. Look for balanced **Saffron**, **Damask Rose**, and **Golden Amber** profiles that suit both bride and groom.',
      tags: ['Wedding Gift', 'Saffron', 'Luxury'],
      coverImage: UNSPLASH_IMAGES.journalAmber,
      faqs: [
        {
          question: 'Are decant discovery sets good for gifting?',
          answer: 'A 3x10ml Royal Discovery Set lets the recipient test three extraits before committing.',
        },
      ],
    },
  ]);

  await TrackingConfigModel.create({
    key: 'default',
    metaPixelId: '123456789012345',
    ga4MeasurementId: 'G-MERA2026LUX',
    gtmContainerId: 'GTM-MERA01',
    updatedBy: admin.email,
  });

  console.log('[SEED] HOUSE OF MERA database seeded successfully!');
  await disconnectDatabase();
}

seed().catch((err) => {
  console.error('[SEED ERROR]', err);
  process.exit(1);
});
