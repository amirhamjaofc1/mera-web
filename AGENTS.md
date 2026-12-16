# AGENTS.md — HOUSE OF MERA Engineering Constitution

Welcome, AI Agents and Engineers. This document defines the non-negotiable architectural, visual, security, and SEO/GEO standards for **HOUSE OF MERA**.

---

## 1. Brand & Design System Constraints
- **Brand Name:** **HOUSE OF MERA** (Middle Eastern & Modern Haute Parfumerie).
- **Logo Component:** Always use `<HouseOfMeraLogo />` (`frontend/src/components/brand/HouseOfMeraLogo.tsx`) in Navbar, Footer, Mobile Drawer, Thermal Labels, and PDF Invoices.
- **Color Tokens:**
  - Alabaster White: `#FFFFFF`, Soft Warm Ivory: `#FAF8F5`
  - Champagne Metallic Gold: `#D4AF37` & `#C5A059` (`luxury-gold-btn` gradient)
  - Deep Charcoal Obsidian: `#1A1A1A`, Muted Slate: `#666666`
- **Typography:** `Cormorant Garamond` (`font-serif`) for headings, `Plus Jakarta Sans` (`font-sans`) for body/UI.
- **Currency:** **BDT (`৳`)** formatted via `formatBdt()` in `frontend/src/lib/utils.ts`.

---

## 2. Security & RBAC Rules (Mandatory)
1. **Never Trust Client Prices:** All cart totals, bundle discounts, promo discounts, and Dhaka/Nationwide shipping fees MUST be recalculated on the backend inside `backend/src/services/pricing.service.ts`.
2. **Validate Every Input with Zod:** Every Express route accepting `body`, `query`, or `params` MUST pass through `validate()` (`backend/src/middleware/validate.middleware.ts`), which also runs recursive `xss` sanitization.
3. **RBAC Matrix:**
   - `SUPER_ADMIN`: Full access (role changes, order deletion, tracking config, finance, courier, products).
   - `MODERATOR`: Orders, fraud checks, incomplete order recovery, courier dispatch, POS, SEO monitor.
   - `ACCOUNTANT`: Finance, Net Profit P&L, Expenses, Ad Spend, Affiliates, Moderator KPIs.
   - `WAREHOUSE`: Inventory, products, order status, courier dispatch, POS.
   - `CUSTOMER`: Public storefront, express checkout, tracking, reviews.
4. **Audit Logging:** Any sensitive admin mutation (price/stock edits, order deletions, status changes, courier dispatches, role changes, POS sales, tracking config updates) MUST call `recordAuditLog()`.

---

## 3. How to Add New Features Safely
- **Adding a New Perfume:**
  1. Add via `POST /api/v1/admin/products` or `backend/src/seeds/seed.ts`.
  2. Include `notes: { top, heart, base }`, at least one `variants[]` entry with `cogs` and `packagingCost`, `geoSummary`, and `faqs[]` so `/llms.txt`, `/llms-full.txt`, and `@graph` JSON-LD update automatically.
- **Adding a New Courier Provider:**
  1. Extend `CourierProvider` in `backend/src/models/Order.model.ts` and `dispatchToCourier()` in `backend/src/services/courier.service.ts`.
  2. Update `dispatchCourierSchema` in `backend/src/validators/order.schema.ts`.
- **Adding a New Admin ERP Module:**
  1. Create a controller in `backend/src/controllers/` and mount it under `/api/v1/admin/*` with `requireAuth` + `requireRoles(...)`.
  2. Add the page under `frontend/src/app/admin/<module>/page.tsx` and register it in `ADMIN_NAV` inside `frontend/src/app/admin/layout.tsx`.
