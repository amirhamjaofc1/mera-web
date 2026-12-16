'use client';

/**
 * @file admin/inventory/page.tsx
 * @description Dynamic Inventory Manager & Flagship Showroom POS:
 *  - Walk-in POS mode deducting live online stock
 *  - Add brand-new perfumes (`POST /admin/products`)
 *  - Inline edit price, COGS, packaging, and stock per variant (`PATCH /admin/products/:id`)
 *  - Add or remove size/decant variants dynamically
 *  - Archive/delete perfumes (`DELETE /admin/products/:id`)
 */

import React, { useEffect, useState } from 'react';
import { Plus, Save, Store, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { apiFetch } from '@/lib/api';
import { MERA_MEDIA } from '@/lib/media';
import { formatBdt } from '@/lib/utils';
import { Product, ProductVariant } from '@/types';

export default function AdminInventoryPosPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [selectedSku, setSelectedSku] = useState('');
  const [qty, setQty] = useState(1);
  const [customerName, setCustomerName] = useState('Walk-In Boutique Guest');
  const [statusMsg, setStatusMsg] = useState('');

  // New Perfume Drawer State
  const [showAddPerfume, setShowAddPerfume] = useState(false);
  const [newPerfume, setNewPerfume] = useState({
    name: '',
    subtitle: '',
    fragranceFamily: 'Royal Oud',
    longevityHours: '14-18 Hours',
    sizeLabel: '100ml Luxury Flacon',
    volumeMl: '100',
    sku: '',
    price: '4200',
    cogs: '1250',
    packagingCost: '160',
    stock: '25',
  });

  // New Variant Draft per Product ID
  const [newVariantMap, setNewVariantMap] = useState<
    Record<string, { sizeLabel: string; volumeMl: string; type: 'FULL_BOTTLE' | 'DECANT' | 'GIFT_SET'; sku: string; price: string; cogs: string; stock: string }>
  >({});

  const loadProducts = async () => {
    try {
      const res = await apiFetch<{ success: boolean; data: Product[] }>('/products');
      const list = res.data || [];
      setProducts(list);
      if (list[0] && !selectedProductId) {
        setSelectedProductId(list[0]._id);
        setSelectedSku(list[0].variants[0]?.sku || '');
      }
    } catch {
      // Handled gracefully
    }
  };

  useEffect(() => {
    void loadProducts();
  }, []);

  const activePosProduct = products.find((p) => p._id === selectedProductId);

  const handlePosSale = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg('');
    try {
      const res = await apiFetch<{ success: boolean; data: { orderNumber: string } }>(
        '/admin/pos/sale',
        {
          method: 'POST',
          body: JSON.stringify({
            customerName,
            customerPhone: '01700000000',
            items: [{ productId: selectedProductId, sku: selectedSku, quantity: qty }],
            paymentMethod: 'CASH_POS',
          }),
        }
      );
      setStatusMsg(`POS Sale recorded (${res.data.orderNumber}). Online stock updated!`);
      void loadProducts();
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'POS sale failed.');
    }
  };

  const updateLocalVariant = (
    productId: string,
    sku: string,
    field: keyof ProductVariant,
    value: number
  ) => {
    setProducts((prev) =>
      prev.map((p) =>
        p._id === productId
          ? {
              ...p,
              variants: p.variants.map((v) => (v.sku === sku ? { ...v, [field]: value } : v)),
            }
          : p
      )
    );
  };

  const handleSaveVariants = async (product: Product) => {
    setStatusMsg('');
    try {
      await apiFetch(`/admin/products/${product._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ variants: product.variants }),
      });
      setStatusMsg(`Saved stock & pricing for ${product.name}.`);
      void loadProducts();
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Failed to save changes.');
    }
  };

  const handleDeleteVariant = async (product: Product, skuToRemove: string) => {
    if (product.variants.length <= 1) {
      setStatusMsg('A perfume must keep at least 1 active variant.');
      return;
    }
    const updatedVariants = product.variants.filter((v) => v.sku !== skuToRemove);
    await apiFetch(`/admin/products/${product._id}`, {
      method: 'PATCH',
      body: JSON.stringify({ variants: updatedVariants }),
    });
    setStatusMsg(`Removed variant ${skuToRemove} from ${product.name}.`);
    void loadProducts();
  };

  const handleAddVariant = async (product: Product) => {
    const draft = newVariantMap[product._id];
    if (!draft || !draft.sizeLabel || !draft.sku) return;
    const nextVariant: ProductVariant = {
      sizeLabel: draft.sizeLabel,
      volumeMl: Number(draft.volumeMl) || 10,
      type: draft.type,
      sku: draft.sku.toUpperCase(),
      price: Number(draft.price) || 0,
      cogs: Number(draft.cogs) || 0,
      packagingCost: 60,
      stock: Number(draft.stock) || 0,
      lowStockThreshold: 5,
    };
    await apiFetch(`/admin/products/${product._id}`, {
      method: 'PATCH',
      body: JSON.stringify({ variants: [...product.variants, nextVariant] }),
    });
    setNewVariantMap((prev) => {
      const copy = { ...prev };
      delete copy[product._id];
      return copy;
    });
    setStatusMsg(`Added ${nextVariant.sizeLabel} to ${product.name}.`);
    void loadProducts();
  };

  const handleCreatePerfume = async (e: React.FormEvent) => {
    e.preventDefault();
    const slug = newPerfume.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const skuPrefix = slug.slice(0, 6).toUpperCase();

    await apiFetch('/admin/products', {
      method: 'POST',
      body: JSON.stringify({
        name: newPerfume.name,
        slug,
        skuPrefix,
        subtitle: newPerfume.subtitle || `${newPerfume.fragranceFamily} Extrait de Parfum`,
        description: `${newPerfume.name} crafted in small batches by HOUSE OF MERA for enduring sillage.`,
        fragranceFamily: newPerfume.fragranceFamily,
        concentration: 'Extrait de Parfum',
        longevityHours: newPerfume.longevityHours,
        sillage: 'Strong',
        occasions: ['Majlis/Evening', 'Wedding/Festive'],
        genderProfile: 'Unisex',
        notes: {
          top: ['Saffron', 'Bergamot'],
          heart: ['Damask Rose', 'Incense'],
          base: ['Cambodian Oud', 'Amber'],
        },
        variants: [
          {
            sizeLabel: newPerfume.sizeLabel,
            volumeMl: Number(newPerfume.volumeMl) || 100,
            type: 'FULL_BOTTLE',
            sku: (newPerfume.sku || `${skuPrefix}-100`).toUpperCase(),
            price: Number(newPerfume.price),
            cogs: Number(newPerfume.cogs),
            packagingCost: Number(newPerfume.packagingCost),
            stock: Number(newPerfume.stock),
            lowStockThreshold: 5,
          },
        ],
        geoSummary: `${newPerfume.name} is an Extrait de Parfum lasting ${newPerfume.longevityHours} in humid climates.`,
        occasionVerdict: 'Ideal for Evening & Festive occasions.',
        faqs: [
          {
            question: `How long does ${newPerfume.name} last?`,
            answer: `Lasts ${newPerfume.longevityHours} in Bangladesh weather.`,
          },
        ],
        images: [MERA_MEDIA.royalOud],
        collections: ['long-lasting-oud-perfumes'],
        isFeatured: true,
        isActive: true,
      }),
    });

    setShowAddPerfume(false);
    setNewPerfume({
      name: '',
      subtitle: '',
      fragranceFamily: 'Royal Oud',
      longevityHours: '14-18 Hours',
      sizeLabel: '100ml Luxury Flacon',
      volumeMl: '100',
      sku: '',
      price: '4200',
      cogs: '1250',
      packagingCost: '160',
      stock: '25',
    });
    setStatusMsg('New perfume added to catalog & live storefront!');
    void loadProducts();
  };

  const handleArchivePerfume = async (product: Product) => {
    await apiFetch(`/admin/products/${product._id}`, { method: 'DELETE' });
    setStatusMsg(`Archived ${product.name}.`);
    void loadProducts();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-mera-obsidian">
            Dynamic Inventory &amp; Showroom POS
          </h1>
          <p className="text-xs text-mera-slate">
            Edit prices, COGS, stock, or add/delete sizes &amp; perfumes in real time.
          </p>
        </div>
        <Button variant="gold" onClick={() => setShowAddPerfume(!showAddPerfume)}>
          <Plus className="mr-1.5 h-4 w-4" />
          {showAddPerfume ? 'Close Form' : 'Add New Perfume'}
        </Button>
      </div>

      {statusMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          {statusMsg}
        </div>
      )}

      {/* [SECTION: Add New Perfume Form] */}
      {showAddPerfume && (
        <form
          onSubmit={handleCreatePerfume}
          className="rounded-2xl border border-mera-gold/40 bg-white p-6 space-y-4 shadow-sm"
        >
          <h2 className="text-base font-bold text-mera-obsidian">Create New Perfume</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Input
              required
              placeholder="Perfume Name (e.g. MERA Amber Noir)"
              value={newPerfume.name}
              onChange={(e) => setNewPerfume({ ...newPerfume, name: e.target.value })}
            />
            <Input
              placeholder="Subtitle (Notes summary)"
              value={newPerfume.subtitle}
              onChange={(e) => setNewPerfume({ ...newPerfume, subtitle: e.target.value })}
            />
            <select
              value={newPerfume.fragranceFamily}
              onChange={(e) => setNewPerfume({ ...newPerfume, fragranceFamily: e.target.value })}
              className="h-11 rounded-md border border-[#E2D6BC] bg-white px-3 text-sm"
            >
              <option value="Royal Oud">Royal Oud</option>
              <option value="Amber & Musk">Amber &amp; Musk</option>
              <option value="Floral & Saffron">Floral &amp; Saffron</option>
              <option value="Woody">Woody</option>
              <option value="Fresh Citrus">Fresh Citrus</option>
            </select>
            <Input
              placeholder="Size (e.g. 100ml Luxury Flacon)"
              value={newPerfume.sizeLabel}
              onChange={(e) => setNewPerfume({ ...newPerfume, sizeLabel: e.target.value })}
            />
            <Input
              placeholder="SKU (e.g. MERA-AN-100)"
              value={newPerfume.sku}
              onChange={(e) => setNewPerfume({ ...newPerfume, sku: e.target.value })}
            />
            <Input
              type="number"
              placeholder="Sale Price (BDT)"
              value={newPerfume.price}
              onChange={(e) => setNewPerfume({ ...newPerfume, price: e.target.value })}
            />
            <Input
              type="number"
              placeholder="COGS (BDT)"
              value={newPerfume.cogs}
              onChange={(e) => setNewPerfume({ ...newPerfume, cogs: e.target.value })}
            />
            <Input
              type="number"
              placeholder="Packaging Cost (BDT)"
              value={newPerfume.packagingCost}
              onChange={(e) => setNewPerfume({ ...newPerfume, packagingCost: e.target.value })}
            />
            <Input
              type="number"
              placeholder="Initial Stock"
              value={newPerfume.stock}
              onChange={(e) => setNewPerfume({ ...newPerfume, stock: e.target.value })}
            />
          </div>
          <Button type="submit" variant="gold">
            Publish Perfume to Catalog
          </Button>
        </form>
      )}

      {/* [SECTION: Fast Showroom POS Mode] */}
      <form
        onSubmit={handlePosSale}
        className="rounded-2xl border border-[#ECEAE4] bg-white p-6 space-y-4"
      >
        <div className="flex items-center gap-2 text-base font-bold text-mera-obsidian">
          <Store className="h-5 w-5 text-mera-gold" /> Flagship Boutique POS Terminal
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <Input
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Customer Name"
          />
          <select
            value={selectedProductId}
            onChange={(e) => {
              const p = products.find((x) => x._id === e.target.value);
              setSelectedProductId(e.target.value);
              setSelectedSku(p?.variants[0]?.sku || '');
            }}
            className="h-11 rounded-md border border-[#E2D6BC] bg-white px-3 text-sm"
          >
            {products.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
          </select>
          <select
            value={selectedSku}
            onChange={(e) => setSelectedSku(e.target.value)}
            className="h-11 rounded-md border border-[#E2D6BC] bg-white px-3 text-sm"
          >
            {activePosProduct?.variants.map((v) => (
              <option key={v.sku} value={v.sku}>
                {v.sizeLabel} ({formatBdt(v.price)})
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <Input
              type="number"
              min={1}
              value={qty}
              onChange={(e) => setQty(Number(e.target.value))}
              className="w-20"
            />
            <Button type="submit" variant="gold" className="flex-1">
              Complete POS
            </Button>
          </div>
        </div>
      </form>

      {/* [SECTION: Dynamic Editable Product & Variant Matrix] */}
      <div className="space-y-5">
        {products.map((p) => {
          const draft = newVariantMap[p._id];
          return (
            <div key={p._id} className="rounded-2xl border border-[#ECEAE4] bg-white p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F3F1EC] pb-3">
                <div>
                  <h3 className="text-lg font-bold text-mera-obsidian">{p.name}</h3>
                  <p className="text-xs text-mera-slate">
                    {p.fragranceFamily} • {p.variants.length} variants
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setNewVariantMap((prev) => ({
                        ...prev,
                        [p._id]: {
                          sizeLabel: '15ml Travel Decant',
                          volumeMl: '15',
                          type: 'DECANT',
                          sku: `${p.skuPrefix}-15D`,
                          price: '1090',
                          cogs: '290',
                          stock: '40',
                        },
                      }))
                    }
                  >
                    <Plus className="mr-1 h-3.5 w-3.5" /> Add Variant
                  </Button>
                  <Button variant="gold" size="sm" onClick={() => handleSaveVariants(p)}>
                    <Save className="mr-1 h-3.5 w-3.5" /> Save Changes
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleArchivePerfume(p)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              {/* Add Variant Inline Row */}
              {draft && (
                <div className="grid grid-cols-2 gap-2 rounded-xl border border-mera-gold/40 bg-[#FAF6EC] p-3 sm:grid-cols-6">
                  <Input
                    placeholder="Size Label"
                    value={draft.sizeLabel}
                    onChange={(e) =>
                      setNewVariantMap((m) => ({ ...m, [p._id]: { ...draft, sizeLabel: e.target.value } }))
                    }
                  />
                  <Input
                    placeholder="SKU"
                    value={draft.sku}
                    onChange={(e) =>
                      setNewVariantMap((m) => ({ ...m, [p._id]: { ...draft, sku: e.target.value } }))
                    }
                  />
                  <Input
                    type="number"
                    placeholder="Price"
                    value={draft.price}
                    onChange={(e) =>
                      setNewVariantMap((m) => ({ ...m, [p._id]: { ...draft, price: e.target.value } }))
                    }
                  />
                  <Input
                    type="number"
                    placeholder="COGS"
                    value={draft.cogs}
                    onChange={(e) =>
                      setNewVariantMap((m) => ({ ...m, [p._id]: { ...draft, cogs: e.target.value } }))
                    }
                  />
                  <Input
                    type="number"
                    placeholder="Stock"
                    value={draft.stock}
                    onChange={(e) =>
                      setNewVariantMap((m) => ({ ...m, [p._id]: { ...draft, stock: e.target.value } }))
                    }
                  />
                  <Button type="button" variant="gold" onClick={() => handleAddVariant(p)}>
                    Confirm Add
                  </Button>
                </div>
              )}

              {/* Editable Variant Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#ECEAE4] text-mera-slate uppercase">
                      <th className="py-2 pr-3">Variant &amp; SKU</th>
                      <th className="py-2 pr-3">Sale Price (৳)</th>
                      <th className="py-2 pr-3">COGS (৳)</th>
                      <th className="py-2 pr-3">Packaging (৳)</th>
                      <th className="py-2 pr-3">Stock Qty</th>
                      <th className="py-2 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F3F1EC]">
                    {p.variants.map((v) => {
                      const low = v.stock <= (v.lowStockThreshold || 5);
                      return (
                        <tr key={v.sku}>
                          <td className="py-2.5 pr-3">
                            <p className="font-semibold text-mera-obsidian">{v.sizeLabel}</p>
                            <p className="text-[11px] text-mera-slate">{v.sku}</p>
                          </td>
                          <td className="py-2.5 pr-3">
                            <input
                              type="number"
                              value={v.price}
                              onChange={(e) =>
                                updateLocalVariant(p._id, v.sku, 'price', Number(e.target.value))
                              }
                              className="h-8 w-24 rounded border border-[#E2D6BC] px-2 text-xs font-semibold"
                            />
                          </td>
                          <td className="py-2.5 pr-3">
                            <input
                              type="number"
                              value={v.cogs ?? 0}
                              onChange={(e) =>
                                updateLocalVariant(p._id, v.sku, 'cogs', Number(e.target.value))
                              }
                              className="h-8 w-24 rounded border border-[#E2D6BC] px-2 text-xs"
                            />
                          </td>
                          <td className="py-2.5 pr-3">
                            <input
                              type="number"
                              value={v.packagingCost ?? 0}
                              onChange={(e) =>
                                updateLocalVariant(
                                  p._id,
                                  v.sku,
                                  'packagingCost',
                                  Number(e.target.value)
                                )
                              }
                              className="h-8 w-20 rounded border border-[#E2D6BC] px-2 text-xs"
                            />
                          </td>
                          <td className="py-2.5 pr-3">
                            <div className="flex items-center gap-2">
                              <input
                                type="number"
                                value={v.stock}
                                onChange={(e) =>
                                  updateLocalVariant(p._id, v.sku, 'stock', Number(e.target.value))
                                }
                                className="h-8 w-20 rounded border border-[#E2D6BC] px-2 text-xs font-bold"
                              />
                              <Badge variant={low ? 'danger' : 'success'}>
                                {low ? 'Low' : 'OK'}
                              </Badge>
                            </div>
                          </td>
                          <td className="py-2.5 text-right">
                            <button
                              type="button"
                              onClick={() => handleDeleteVariant(p, v.sku)}
                              className="rounded p-1.5 text-mera-slate hover:bg-red-50 hover:text-red-600"
                              aria-label={`Delete ${v.sku}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
