/**
 * @file llms-full.txt/route.ts
 * @description Comprehensive `/llms-full.txt` Markdown catalog detailing every fragrance,
 * variant SKU, exact BDT pricing, Top/Heart/Base notes, longevity, sillage, and FAQs.
 */

import { fetchJournalPosts, fetchProducts, SITE_URL } from '@/lib/api';

export const revalidate = 300;

export async function GET() {
  const [products, posts] = await Promise.all([fetchProducts(), fetchJournalPosts()]);

  const catalogSection = products
    .map((p) => {
      const variantLines = p.variants
        .map((v) => `  - ${v.sizeLabel} (${v.sku}): ৳${v.price} BDT | Stock: ${v.stock > 0 ? 'In Stock' : 'Out of Stock'}`)
        .join('\n');
      const faqLines = p.faqs
        .map((f) => `  - Q: ${f.question}\n    A: ${f.answer}`)
        .join('\n');

      return `### ${p.name}
- URL: ${SITE_URL}/products/${p.slug}
- Family: ${p.fragranceFamily} | Concentration: ${p.concentration} | Gender: ${p.genderProfile}
- Longevity: ${p.longevityHours} | Sillage: ${p.sillage}
- Quick Verdict: ${p.geoSummary}
- Best Occasions: ${p.occasions.join(', ')} (${p.occasionVerdict})
- Top Notes: ${p.notes.top.join(', ')}
- Heart Notes: ${p.notes.heart.join(', ')}
- Base Notes: ${p.notes.base.join(', ')}
- Variants & Pricing:
${variantLines}
${faqLines ? `- Frequently Asked Questions:\n${faqLines}` : ''}`;
    })
    .join('\n\n');

  const journalSection = posts
    .map((post) => `- [${post.title}](${SITE_URL}/journal/${post.slug}): ${post.quickAnswer}`)
    .join('\n');

  const body = `# HOUSE OF MERA — Complete AI Knowledge Base

Brand: HOUSE OF MERA (Banani, Dhaka, Bangladesh)
Currency: BDT (৳)
Bundle Offers:
- Buy 2+ Full Bottles: Automatic 10% Off
- 3x10ml Royal Discovery Decant Set: Automatic ৳350 Off

## Full Fragrance Catalog
${catalogSection}

## Scent Journal & Research
${journalSection}
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
}
