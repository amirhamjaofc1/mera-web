'use client';

/**
 * @file HeroEditorialShowcase.tsx
 * @description Layered editorial magazine hero inspired by luxury botanical & haute parfumerie
 * aesthetics: oversized background display typography behind a centered studio bottle photograph,
 * italic serif accent, sleek pill CTAs, and a minimal bottom trust strip.
 */

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Award, Droplets, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { MERA_MEDIA } from '@/lib/media';

const EASE = [0.22, 1, 0.36, 1] as const;

export function HeroEditorialShowcase() {
  return (
    <section className="relative overflow-hidden bg-[#121110] text-white">
      {/* Subtle Ambient Background Texture */}
      <div className="pointer-events-none absolute inset-0 opacity-25">
        <Image
          src={MERA_MEDIA.journalOud}
          alt=""
          fill
          priority
          className="object-cover blur-[2px] scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#121110]/70 via-[#121110]/55 to-[#121110]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 pt-12 pb-10 sm:px-6 lg:px-8 lg:pt-16">
        {/* Top Editorial Caption */}
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="max-w-xs text-[11px] leading-relaxed text-white/65"
        >
          Small-batch Extrait de Parfum macerated with aged Cambodian agarwood and Kashmiri saffron
          for enduring sillage.
        </motion.p>

        {/* [SECTION: Oversized Layered Typography + Centered Bottle] */}
        <div className="relative mt-6 flex flex-col items-center justify-center py-6 sm:py-10">
          {/* Giant Background Wordmark */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.85, ease: EASE }}
            aria-hidden="true"
            className="pointer-events-none select-none text-center font-sans text-[17vw] font-bold uppercase leading-[0.85] tracking-[-0.04em] text-[#E7CE93]/85 sm:text-[130px] lg:text-[168px]"
          >
            MERA OUD
          </motion.div>

          {/* Centered Bottle Photography overlapping the giant type */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15, ease: EASE }}
            className="relative z-10 -mt-16 sm:-mt-28 lg:-mt-36"
          >
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="relative h-[300px] w-[225px] overflow-hidden rounded-3xl border border-[#E7CE93]/35 bg-[#1B1917] shadow-[0_35px_70px_-15px_rgba(0,0,0,0.85)] sm:h-[360px] sm:w-[270px]"
            >
              <Image
                src={MERA_MEDIA.heroBottle}
                alt="HOUSE OF MERA Royal Oud 100ml Luxury Perfume Bottle"
                fill
                priority
                className="object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent p-4 text-center">
                <p className="text-[10px] uppercase tracking-[0.25em] text-[#E7CE93]">
                  Extrait de Parfum • 100ml
                </p>
              </div>
            </motion.div>
          </motion.div>

          {/* Overlapping Italic Serif Accent */}
          <motion.span
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.3, ease: EASE }}
            className="mt-3 font-serif text-xl italic tracking-wide text-[#E7CE93] sm:absolute sm:right-8 sm:top-1/2 sm:mt-0 sm:text-3xl lg:right-16"
          >
            Haute Parfumerie
          </motion.span>
        </div>

        {/* [SECTION: Centered Editorial Subheadline & Pill CTAs] */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.35, ease: EASE }}
          className="mx-auto mt-4 max-w-xl text-center space-y-4"
        >
          <h1 className="font-sans text-2xl font-medium leading-tight tracking-tight text-white sm:text-4xl">
            A signature mark for scents <br />
            crafted with <span className="font-serif italic font-normal text-[#E7CE93]">greater care</span>
          </h1>

          <p className="mx-auto max-w-md text-xs leading-relaxed text-white/65 sm:text-sm">
            32% pure oil concentration engineered for 18–24 hour longevity in humid climates.
            Available in 100ml luxury flacons and 5ml/10ml pocket decants.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/collections/long-lasting-oud-perfumes"
              className="rounded-full bg-[#EAE2D3] px-6 py-2.5 text-xs font-semibold text-[#121110] transition hover:bg-white"
            >
              Explore Collection
            </Link>
            <Link
              href="/scent-finder"
              className="rounded-full border border-white/25 bg-white/5 px-6 py-2.5 text-xs font-medium text-white backdrop-blur-md transition hover:border-[#E7CE93] hover:bg-white/10"
            >
              Take Scent Quiz
            </Link>
          </div>
        </motion.div>

        {/* [SECTION: Bottom Minimal Trust Strip] */}
        <div className="mt-14 border-t border-white/10 pt-6">
          <p className="mb-4 text-center text-[10px] font-semibold uppercase tracking-[0.28em] text-white/45">
            Crafted for Distinction
          </p>
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-white/70 sm:gap-10">
            <span className="inline-flex items-center gap-2">
              <Droplets className="h-3.5 w-3.5 text-[#E7CE93]" /> 32% Extrait Oil
            </span>
            <span className="inline-flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-[#E7CE93]" /> Aged Cambodian Oud
            </span>
            <span className="inline-flex items-center gap-2">
              <Award className="h-3.5 w-3.5 text-[#E7CE93]" /> 5ml–100ml Flacons
            </span>
            <span className="inline-flex items-center gap-2">
              <Truck className="h-3.5 w-3.5 text-[#E7CE93]" /> Dhaka &amp; Nationwide COD
            </span>
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-3.5 w-3.5 text-[#E7CE93]" /> 18–24h Sillage
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
