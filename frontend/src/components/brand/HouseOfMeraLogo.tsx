/**
 * @file HouseOfMeraLogo.tsx
 * @description Bespoke inline SVG brand emblem for HOUSE OF MERA.
 * Features a symmetrical 8-pointed Middle Eastern geometric arabesque star in metallic champagne gold
 * (`#D4AF37`), an intertwined calligraphic "M" monogram, and stacked editorial typography:
 * "HOUSE OF" in wide-tracked small caps + "MERA" in bold display serif.
 * Used across Navbar, Footer, Mobile Drawer, Thermal Shipping Labels, and PDF Invoices.
 */

import React from 'react';
import { cn } from '@/lib/utils';

interface HouseOfMeraLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'gold' | 'monochrome';
  showText?: boolean;
}

export function HouseOfMeraLogo({
  className,
  size = 'md',
  variant = 'gold',
  showText = true,
}: HouseOfMeraLogoProps) {
  const iconDim = size === 'sm' ? 32 : size === 'lg' ? 56 : 42;
  const strokeColor = variant === 'monochrome' ? '#1A1A1A' : 'url(#meraGoldGrad)';
  const textColor = variant === 'monochrome' ? 'text-black' : 'text-mera-obsidian';

  return (
    <div className={cn('inline-flex flex-col items-center select-none', className)}>
      {/* [SECTION: 8-Pointed Arabesque Star + Calligraphic "M" Monogram SVG] */}
      <svg
        width={iconDim}
        height={iconDim}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="HOUSE OF MERA Emblem"
      >
        <defs>
          <linearGradient id="meraGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#D4AF37" />
            <stop offset="50%" stopColor="#F3E5AB" />
            <stop offset="100%" stopColor="#B8860B" />
          </linearGradient>
        </defs>

        {/* Outer rotated squares forming symmetrical 8-pointed Islamic geometric star (Rub el Hizb) */}
        <rect
          x="18"
          y="18"
          width="64"
          height="64"
          stroke={strokeColor}
          strokeWidth="2.6"
        />
        <rect
          x="18"
          y="18"
          width="64"
          height="64"
          transform="rotate(45 50 50)"
          stroke={strokeColor}
          strokeWidth="2.6"
        />

        {/* Inner octagonal filigree ring */}
        <circle cx="50" cy="50" r="24" stroke={strokeColor} strokeWidth="1.4" opacity="0.85" />

        {/* Intertwined Calligraphic "M" Monogram */}
        <path
          d="M34 64V38L50 55L66 38V64"
          stroke={strokeColor}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Crown dot above the M apex */}
        <circle cx="50" cy="31" r="2.2" fill={variant === 'monochrome' ? '#1A1A1A' : '#D4AF37'} />
      </svg>

      {/* [SECTION: Stacked Editorial Typography] */}
      {showText && (
        <div className={cn('mt-1.5 flex flex-col items-center leading-none', textColor)}>
          <span
            className="font-sans text-[9px] font-semibold uppercase tracking-[0.35em] text-mera-champagne"
            style={{ letterSpacing: '0.35em' }}
          >
            HOUSE OF
          </span>
          <span
            className={cn(
              'font-serif font-bold tracking-[0.14em]',
              size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-xl'
            )}
          >
            MERA
          </span>
        </div>
      )}
    </div>
  );
}
