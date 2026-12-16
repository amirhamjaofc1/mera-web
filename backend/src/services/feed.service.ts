/**
 * @file feed.service.ts
 * @description Generates auto-synced XML and JSON Product Catalog Feeds for
 * Meta (Facebook/Instagram Shop), Google Merchant Center, and TikTok Shop.
 */

import { env } from '../config/env';
import { ProductModel } from '../models/Product.model';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Generates an RSS 2.0 / Google Merchant & Meta Catalog compatible XML feed in BDT.
 */
export async function generateCatalogXmlFeed(channel: 'META' | 'GOOGLE'): Promise<string> {
  const products = await ProductModel.find({ isActive: true }).lean();
  const itemsXml: string[] = [];

  for (const product of products) {
    const primaryVariant = product.variants[0];
    if (!primaryVariant) continue;
    const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0);
    const availability = totalStock > 0 ? 'in stock' : 'out of stock';
    const link = `${env.APP_URL}/products/${product.slug}`;
    const image = product.images[0] || '';

    itemsXml.push(`
    <item>
      <g:id>${escapeXml(primaryVariant.sku)}</g:id>
      <g:title>${escapeXml(`${product.name} — ${primaryVariant.sizeLabel}`)}</g:title>
      <g:description>${escapeXml(product.geoSummary || product.subtitle)}</g:description>
      <g:link>${escapeXml(link)}</g:link>
      <g:image_link>${escapeXml(image)}</g:image_link>
      <g:brand>HOUSE OF MERA</g:brand>
      <g:condition>new</g:condition>
      <g:availability>${availability}</g:availability>
      <g:price>${primaryVariant.price} BDT</g:price>
      <g:google_product_category>Health &amp; Beauty &gt; Personal Care &gt; Cosmetics &gt; Perfume &amp; Cologne</g:google_product_category>
      <g:custom_label_0>${escapeXml(product.fragranceFamily)}</g:custom_label_0>
    </item>`);
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
  <channel>
    <title>HOUSE OF MERA — ${channel} Luxury Fragrance Catalog</title>
    <link>${escapeXml(env.APP_URL)}</link>
    <description>Middle Eastern &amp; Modern Haute Parfumerie in Bangladesh (BDT)</description>${itemsXml.join('')}
  </channel>
</rss>`;
}

/**
 * Generates a structured JSON Product Feed for TikTok Shop & Catalog Sync.
 */
export async function generateTikTokJsonFeed() {
  const products = await ProductModel.find({ isActive: true }).lean();
  return products.flatMap((product) =>
    product.variants.map((variant) => ({
      sku_id: variant.sku,
      title: `${product.name} (${variant.sizeLabel})`,
      description: product.geoSummary,
      availability: variant.stock > 0 ? 'IN_STOCK' : 'OUT_OF_STOCK',
      price: variant.price,
      currency: 'BDT',
      brand: 'HOUSE OF MERA',
      category: product.fragranceFamily,
      link: `${env.APP_URL}/products/${product.slug}`,
      image_link: product.images[0] || '',
    }))
  );
}
