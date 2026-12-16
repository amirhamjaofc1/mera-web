'use client';

/**
 * @file CartContext.tsx
 * @description Client-side Cart & Glassmorphic Drawer state persisted in localStorage,
 * supporting bundle discount previews ("Buy 2 Full Bottles Get 10% Off", "3x10ml Discovery Set").
 */

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { CartItem } from '@/types';

interface CartContextValue {
  items: CartItem[];
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (item: CartItem) => void;
  removeItem: (sku: string) => void;
  updateQuantity: (sku: string, quantity: number) => void;
  clearCart: () => void;
  totalCount: number;
  subtotal: number;
  estimatedBundleDiscount: number;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = 'mera_cart_v1';

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setItems(JSON.parse(saved));
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  }, [items]);

  const addItem = (newItem: CartItem) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.sku === newItem.sku);
      if (existing) {
        return prev.map((i) =>
          i.sku === newItem.sku ? { ...i, quantity: i.quantity + newItem.quantity } : i
        );
      }
      return [...prev, newItem];
    });
    setIsDrawerOpen(true);
  };

  const removeItem = (sku: string) => {
    setItems((prev) => prev.filter((i) => i.sku !== sku));
  };

  const updateQuantity = (sku: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(sku);
      return;
    }
    setItems((prev) => prev.map((i) => (i.sku === sku ? { ...i, quantity } : i)));
  };

  const clearCart = () => setItems([]);

  const { totalCount, subtotal, estimatedBundleDiscount } = useMemo(() => {
    let count = 0;
    let sub = 0;
    let fullBottles = 0;
    let decants10ml = 0;

    for (const item of items) {
      count += item.quantity;
      sub += item.unitPrice * item.quantity;
      if (item.variantType === 'FULL_BOTTLE') fullBottles += item.quantity;
      if (item.variantType === 'DECANT' && item.volumeMl === 10) decants10ml += item.quantity;
    }

    let discount = 0;
    if (fullBottles >= 2) discount = Math.round(sub * 0.1);
    else if (decants10ml >= 3) discount = 350;

    return { totalCount: count, subtotal: sub, estimatedBundleDiscount: discount };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        isDrawerOpen,
        openDrawer: () => setIsDrawerOpen(true),
        closeDrawer: () => setIsDrawerOpen(false),
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        totalCount,
        subtotal,
        estimatedBundleDiscount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
