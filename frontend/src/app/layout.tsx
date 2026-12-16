/**
 * @file layout.tsx
 * @description Root Next.js App Router layout configuring Plus Jakarta Sans as the unified,
 * modern, eye-relaxing typeface across the entire HOUSE OF MERA platform.
 */

import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { CartProvider } from '@/components/layout/CartContext';
import { CartDrawer } from '@/components/layout/CartDrawer';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { JsonLdGraph } from '@/components/seo/JsonLdGraph';
import { SITE_URL } from '@/lib/api';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'HOUSE OF MERA | Middle Eastern & Modern Haute Parfumerie',
    template: '%s | HOUSE OF MERA',
  },
  description:
    'Discover HOUSE OF MERA — luxury Extrait de Parfum, aged Cambodian Oud, Saffron Velvet, and pocket decants in Bangladesh with 18–24h longevity and express BDT delivery.',
  openGraph: {
    type: 'website',
    siteName: 'HOUSE OF MERA',
    title: 'HOUSE OF MERA | Haute Parfumerie',
    description: 'Middle Eastern & Modern Extrait de Parfum crafted for lasting sillage.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const globalGraph = [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'HOUSE OF MERA',
      url: SITE_URL,
      sameAs: [
        'https://www.facebook.com/houseofmera',
        'https://www.instagram.com/houseofmera',
        'https://www.tiktok.com/@houseofmera',
      ],
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: 'HOUSE OF MERA',
      publisher: { '@id': `${SITE_URL}/#organization` },
      potentialAction: {
        '@type': 'SearchAction',
        target: `${SITE_URL}/collections/long-lasting-oud-perfumes?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  ];

  return (
    <html lang="en" className={jakarta.variable}>
      <body className="font-sans min-h-screen flex flex-col bg-white text-mera-obsidian">
        <JsonLdGraph nodes={globalGraph} />
        <CartProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
