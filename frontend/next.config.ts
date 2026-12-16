/**
 * @file next.config.ts
 * @description Next.js 15+ configuration enabling verified Unsplash luxury photography,
 * AVIF/WebP image optimization, and package import optimization.
 */

import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
  experimental: {
    optimizePackageImports: ['lucide-react', 'framer-motion'],
  },
};

export default nextConfig;
