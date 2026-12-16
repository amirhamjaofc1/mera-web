# ARCHITECTURE_AND_CODE_GUIDE.md — Complete Codebase Walkthrough

This guide explains every folder, storefront page, Admin ERP tab, and end-to-end data flow in **HOUSE OF MERA**.

---

## 1. Complete Folder & File Map

### Root (`/`)
- `package.json`: Workspace scripts (`dev:backend`, `dev:frontend`, `build:backend`, `build:frontend`, `typecheck`, `seed`).
- `AGENTS.md`: Engineering rules, RBAC matrix, and extension guide.
- `ARCHITECTURE_AND_CODE_GUIDE.md`: This complete walkthrough.

### Backend (`/backend`)
- `src/config/`: `env.ts` (Zod env validation), `db.ts` (Mongoose connection), `auth.ts` (scrypt hashing, JWT, RBAC roles).
- `src/middleware/`: `auth.middleware.ts` (`requireAuth`, `requireRoles`), `validate.middleware.ts` (Zod + XSS), `rateLimit.middleware.ts`, `audit.middleware.ts` (`AuditLog`), `error.middleware.ts`.
- `src/models/`: 14 indexed Mongoose schemas (`User`, `Product`, `Order`, `IncompleteOrder`, `Review`, `CouponAffiliate`, `Expense`, `AdSpend`, `LoyaltyTransaction`, `AuditLog`, `JournalPost`, `TrackingConfig`, `CourierDispatch`, `NotificationLog`).
- `src/validators/`: Zod schemas (`auth`, `product`, `checkout`, `order`, `erp`).
- `src/services/`: Business logic engines (`pricing.service.ts`, `fraud.service.ts`, `courier.service.ts`, `payment.service.ts`, `profit.service.ts`, `capi.service.ts`, `notification.service.ts`, `feed.service.ts`).
- `src/controllers/` & `src/routes/index.ts`: Modular REST API v1 endpoints.
- `src/seeds/seed.ts`: Populates staff accounts, 5 luxury perfumes, sample orders, leads, and Journal posts.

### Frontend (`/frontend`)
- `src/components/brand/HouseOfMeraLogo.tsx`: Custom 8-pointed arabesque star + calligraphic "M" monogram SVG.
- `src/components/ui/`: Shadcn UI primitives (`button`, `badge`, `card`, `input`).
- `src/components/layout/`: `CartContext.tsx`, `Navbar.tsx`, `Footer.tsx`, `CartDrawer.tsx`.
- `src/components/storefront/`: `HeroBottle3D.tsx`, `FragrancePyramid.tsx`, `GeoProductVerdict.tsx`, `ProductCard.tsx`, `ProductDetailClient.tsx`, `ScentFinderQuiz.tsx`, `ExpressCheckoutForm.tsx`, `LiveOrderToast.tsx`.
- `src/components/seo/JsonLdGraph.tsx`: `@graph` JSON-LD Knowledge Graph injector.
- `src/components/admin/ThermalLabelPrint.tsx`: 4x6 thermal barcode label & invoice printer.

---

## 2. Page-by-Page & Admin-Tab Breakdown

### Customer Storefront Pages
1. **Home (`/`)** — `src/app/(storefront)/page.tsx`
   - Renders `HeroBottle3D` (60fps pointer-tilt showcase + reduced-motion fallback), craftsmanship pillars, featured `ProductCard` grid, and programmatic collection links. Powered by `fetchProducts()`.
2. **Collections (`/collections/[slug]`)** — `src/app/(storefront)/collections/[slug]/page.tsx`
   - Programmatic SEO landing pages (`long-lasting-oud-perfumes`, `wedding-gift-perfumes`, `pocket-decants`) with `BreadcrumbList` JSON-LD and GEO verdict banner.
3. **Product Detail (`/products/[slug]`)** — `src/app/(storefront)/products/[slug]/page.tsx` + `ProductDetailClient.tsx`
   - Renders bottle/decant/gift-set variant selector, Frequently Bought Together combo builder, `FragrancePyramid`, `GeoProductVerdict`, FAQ section, and verified reviews. Injects `Product` + `BreadcrumbList` + `FAQPage` JSON-LD.
4. **Scent Finder Quiz (`/scent-finder`)** — `src/app/(storefront)/scent-finder/page.tsx`
   - Calls `POST /api/v1/products/scent-finder` to rank perfumes by family, occasion, and sillage.
5. **10-Second Express Checkout (`/checkout`)** — `src/app/(storefront)/checkout/page.tsx` + `ExpressCheckoutForm.tsx`
   - Debounces `POST /api/v1/checkout/incomplete` as Name/Phone are typed; submits `POST /api/v1/checkout/order` with server-side BDT calculation.
6. **Live Order Tracking (`/track`)** — `src/app/(storefront)/track/page.tsx`
   - Calls `GET /api/v1/orders/track?query=` by `#MERA-XXXX` or phone number.
7. **Scent Journal (`/journal`, `/journal/[slug]`)** & **Local GEO Pages (`/perfume-delivery-dhaka`, `/perfume-delivery-chattogram`)**
   - Editorial & local delivery pages with `Article` JSON-LD.
8. **AI & Search Crawler Routes**
   - `/llms.txt`, `/llms-full.txt`, `/robots.txt`, `/sitemap.xml`, `/sitemap-news.xml`.

### Business Owner Super-Dashboard & ERP (`/admin/*`)
1. **Executive Overview (`/admin`)** — Calls `GET /api/v1/admin/finance/profit` for Gross Revenue, True Net Profit, Return Rate %, daily bar chart, and top perfumes.
2. **Orders & Courier (`/admin/orders`)** — Lists orders with Fraud Risk badges, 1-click Steadfast/Pathao/RedX dispatch (`POST /admin/orders/:id/dispatch`), and `ThermalLabelPrint`.
3. **Incomplete Leads (`/admin/incomplete`)** — Shows abandoned checkout leads with 1-click conversion (`POST /admin/incomplete-orders/:id/convert`).
4. **Inventory & POS (`/admin/inventory`)** — Per-variant stock matrix + Showroom POS terminal (`POST /admin/pos/sale`).
5. **Net Profit & P&L (`/admin/finance`)** — Record Ad Spend (`POST /admin/finance/ad-spend`) and Expenses (`POST /admin/finance/expenses`).
6. **Affiliates & Team (`/admin/affiliates`)** — Influencer promo codes (`GET/POST /admin/affiliates`) and moderator delivery success ratios (`GET /admin/moderators/kpi`).
7. **Tracking & Feeds (`/admin/tracking`)** — Configure Meta CAPI, TikTok, GA4, SMS/WhatsApp webhooks (`GET/PUT /admin/tracking-config`) and copy XML/JSON feed URLs.
8. **SEO & GEO Monitor (`/admin/seo-geo`)** — Live `/llms.txt` & JSON-LD health status (`GET /admin/seo-health`) + AI FAQ generator.

---

## 3. End-to-End Order & Net Profit Data Flow (ASCII)

```text
[Customer Browser: /checkout]
   |
   |-- (typing Name/Phone, 800ms debounce) --> POST /api/v1/checkout/incomplete --> [IncompleteOrder DB]
   |
   '-- (Submit Order) --> POST /api/v1/checkout/order
                              |
                              +--> Zod + XSS Sanitize + RateLimit
                              +--> pricing.service.ts (Recalculate BDT, Bundles, Shipping)
                              +--> fraud.service.ts (Phone History Risk Score)
                              +--> OrderModel.create() + ProductModel stock decrement
                              +--> capi.service.ts (Meta CAPI / TikTok Purchase)
                              +--> notification.service.ts (SMS / WhatsApp Confirmed)
                              |
[Admin ERP: /admin/orders] <--+
   |
   '-- (1-Click Dispatch) --> POST /api/v1/admin/orders/:id/dispatch
                                  |
                                  +--> courier.service.ts (Steadfast / Pathao / RedX)
                                  +--> AuditLogModel + ThermalLabelPrint
                                  |
[Delivered / Webhook] ------------+
   |
   '-- profit.service.ts: Net Profit = Gross Revenue - (COGS + Packaging + Ads + Courier + OpEx)
```
