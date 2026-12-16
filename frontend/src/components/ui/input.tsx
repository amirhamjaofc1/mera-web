/**
 * @file input.tsx
 * @description Shadcn UI Input primitive with gold focus ring.
 */

import * as React from 'react';
import { cn } from '@/lib/utils';

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => (
    <input
      type={type}
      ref={ref}
      className={cn(
        'flex h-11 w-full rounded-md border border-[#E2D6BC] bg-white px-3.5 py-2 text-sm text-mera-obsidian placeholder:text-mera-slate/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mera-gold disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
      {...props}
    />
  )
);
Input.displayName = 'Input';
