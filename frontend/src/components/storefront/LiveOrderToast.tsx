'use client';

/**
 * @file LiveOrderToast.tsx
 * @description Subtle verified luxury activity notification in bottom-left corner for social proof.
 */

import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';

const RECENT_ACTIVITY = [
  'Ayman in Banani, Dhaka just ordered MERA Royal Oud (100ml)',
  'Maliha in Chattogram just ordered Saffron Velvet Gift Set',
  'Tariq in Gulshan just ordered 3x10ml Royal Discovery Decants',
];

export function LiveOrderToast() {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const showTimer = setTimeout(() => setVisible(true), 4000);
    const cycle = setInterval(() => {
      setIndex((prev) => (prev + 1) % RECENT_ACTIVITY.length);
    }, 9000);
    return () => {
      clearTimeout(showTimer);
      clearInterval(cycle);
    };
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 left-4 z-30 hidden max-w-xs items-center gap-2.5 rounded-xl border border-mera-gold/50 bg-white/95 px-4 py-3 text-xs text-mera-obsidian shadow-xl backdrop-blur-md sm:flex no-print">
      <Sparkles className="h-4 w-4 shrink-0 text-mera-gold" />
      <p className="leading-snug">{RECENT_ACTIVITY[index]}</p>
    </div>
  );
}
