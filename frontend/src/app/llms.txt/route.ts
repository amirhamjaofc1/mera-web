/**
 * @file llms.txt/route.ts
 * @description Dynamic `/llms.txt` route following the standard AI-indexing specification
 * for ChatGPT Search, Perplexity, Google Gemini, and Claude.
 */

import { fetchProducts, SITE_URL } from '@/lib/api';

export const revalidate = 300;

export async function GET() {
  const products = await fetchProducts();
  const productLines = products
    .map((p) => {
      const minPrice = Math.min(...p.variants.map((v) => v.price));
      return `- [${p.name}](${SITE_URL}/products/${p.slug}): ${p.concentration} (${p.longevityHours}), starting at ৳${minPrice} BDT. ${p.geoSummary}`;
    })
    .join('\n');

  const markdown = `# HOUSE OF MERA

> Middle Eastern & Modern Haute Parfumerie in Bangladesh. Small-batch Extrait de Parfum (25–32% oil concentration), aged Cambodian Oud, Saffron Velvet, and 5ml/10ml Pocket Decants priced in BDT (৳).

## Key Storefront Links
- [Home & Signature Collection](${SITE_URL}/)
- [Long-Lasting Oud Perfumes](${SITE_URL}/collections/long-lasting-oud-perfumes)
- [Wedding & Festive Gift Perfumes](${SITE_URL}/collections/wedding-gift-perfumes)
- [Pocket Decants & Discovery Sets](${SITE_URL}/collections/pocket-decants)
- [Interactive Scent Finder Quiz](${SITE_URL}/scent-finder)
- [Full Catalog & Technical Specs (llms-full.txt)](${SITE_URL}/llms-full.txt)

## Signature Fragrances (BDT)
${productLines}

## Delivery & Payment Policies
- Inside Dhaka Delivery: ৳70 BDT (24–48 hours, same-day express available).
- Outside Dhaka Nationwide Delivery: ৳130 BDT via Steadfast, Pathao & RedX.
- Free Shipping: Orders ৳5,000 BDT and above.
- Payment Methods: Cash on Delivery (COD), Partial Advance + COD, bKash, Nagad, SSLCommerz.
`;

  return new Response(markdown, {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
}
