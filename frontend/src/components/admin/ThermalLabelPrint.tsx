'use client';

/**
 * @file ThermalLabelPrint.tsx
 * @description 4x6 Thermal-Printer-Ready Shipping Sticker & PDF Customer Invoice
 * branded with <HouseOfMeraLogo /> and SVG barcode strip.
 */

import React from 'react';
import { Printer, X } from 'lucide-react';
import { HouseOfMeraLogo } from '@/components/brand/HouseOfMeraLogo';
import { Button } from '@/components/ui/button';
import { formatBdt } from '@/lib/utils';
import { OrderRecord } from '@/types';

export function ThermalLabelPrint({
  order,
  onClose,
}: {
  order: OrderRecord;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between no-print">
          <h3 className="font-serif text-xl font-bold">Thermal Label &amp; Invoice</h3>
          <div className="flex gap-2">
            <Button variant="gold" size="sm" onClick={() => window.print()}>
              <Printer className="mr-1.5 h-4 w-4" /> Print / Save PDF
            </Button>
            <button type="button" onClick={onClose} aria-label="Close Print Preview">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Printable 4x6 Thermal Area */}
        <div className="thermal-print-area rounded-xl border-2 border-black p-4 text-xs text-black space-y-3">
          <div className="flex items-center justify-between border-b border-black pb-2">
            <HouseOfMeraLogo size="sm" variant="monochrome" />
            <div className="text-right">
              <p className="font-bold text-sm">{order.orderNumber}</p>
              <p className="text-[10px]">
                {new Date(order.createdAt).toLocaleDateString('en-BD')}
              </p>
            </div>
          </div>

          <div className="space-y-0.5">
            <p className="text-[10px] uppercase font-bold">Deliver To:</p>
            <p className="font-bold text-sm">{order.customer.name}</p>
            <p className="font-semibold">{order.customer.phone}</p>
            <p>{order.customer.address}</p>
          </div>

          <div className="border-y border-black py-2 space-y-1">
            {order.items.map((item) => (
              <div key={item.sku} className="flex justify-between">
                <span>
                  {item.productName} ({item.sizeLabel}) × {item.quantity}
                </span>
                <span className="font-semibold">{formatBdt(item.unitPrice * item.quantity)}</span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between font-bold text-sm">
            <span>COD COLLECTIBLE:</span>
            <span>{formatBdt(order.pricing.codDue)}</span>
          </div>

          {/* Crisp SVG Barcode Strip */}
          <div className="pt-1 text-center">
            <svg viewBox="0 0 220 36" className="mx-auto h-9 w-52">
              {Array.from({ length: 38 }).map((_, idx) => (
                <rect
                  key={idx}
                  x={idx * 5.8}
                  y={0}
                  width={idx % 3 === 0 ? 3 : 1.5}
                  height={30}
                  fill="#000"
                />
              ))}
            </svg>
            <p className="text-[10px] tracking-widest font-mono">
              {order.courier.trackingCode || order.orderNumber}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
