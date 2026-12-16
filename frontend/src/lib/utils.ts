/**
 * @file utils.ts
 * @description Tailwind class-merging utility (`cn`) for Shadcn UI and BDT currency formatter.
 */

import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Formats a numeric amount in Bangladeshi Taka (`৳`).
 */
export function formatBdt(amount: number): string {
  return `৳${Math.round(amount).toLocaleString('en-BD')}`;
}
