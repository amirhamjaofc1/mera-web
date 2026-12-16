/**
 * @file index.ts (Routes)
 * @description Central REST API v1 router mapping all public storefront, checkout, tracking,
 * RBAC-protected admin/ERP, catalog feed, and HMAC webhook endpoints.
 */

import { Router } from 'express';
import { ROLES, STAFF_ROLES } from '../config/auth';
import * as authCtrl from '../controllers/auth.controller';
import * as checkoutCtrl from '../controllers/checkout.controller';
import * as erpCtrl from '../controllers/erp.controller';
import * as feedCtrl from '../controllers/feed.controller';
import * as orderCtrl from '../controllers/order.controller';
import * as productCtrl from '../controllers/product.controller';
import * as webhookCtrl from '../controllers/webhook.controller';
import { requireAuth, requirePermission, requireRoles } from '../middleware/auth.middleware';
import {
  authRateLimiter,
  checkoutRateLimiter,
  trackingRateLimiter,
} from '../middleware/rateLimit.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  createStaffSchema,
  loginSchema,
  registerSchema,
  updateRoleSchema,
  updateStaffPermissionsSchema,
} from '../validators/auth.schema';
import {
  calculateCheckoutSchema,
  incompleteOrderSchema,
  placeOrderSchema,
} from '../validators/checkout.schema';
import {
  createAdSpendSchema,
  createAffiliateSchema,
  createExpenseSchema,
  createJournalPostSchema,
  updateTrackingConfigSchema,
} from '../validators/erp.schema';
import {
  dispatchCourierSchema,
  posSaleSchema,
  updateOrderStatusSchema,
} from '../validators/order.schema';
import {
  createProductSchema,
  createReviewSchema,
  scentFinderSchema,
  updateProductSchema,
} from '../validators/product.schema';

const router = Router();

// [SECTION: Health Check]
router.get('/health', (_req, res) => {
  res.json({ success: true, service: 'HOUSE OF MERA API', status: 'operational' });
});

// [SECTION: Authentication & RBAC]
router.post('/auth/register', authRateLimiter, validate({ body: registerSchema }), authCtrl.register);
router.post('/auth/login', authRateLimiter, validate({ body: loginSchema }), authCtrl.login);
router.post('/auth/logout', authCtrl.logout);
router.get('/auth/me', requireAuth, authCtrl.getCurrentUser);
router.patch(
  '/admin/users/:id/role',
  requireAuth,
  requireRoles(ROLES.SUPER_ADMIN),
  validate({ body: updateRoleSchema }),
  authCtrl.updateUserRole
);
router.get(
  '/admin/staff',
  requireAuth,
  requireRoles(ROLES.SUPER_ADMIN),
  authCtrl.listStaffMembers
);
router.post(
  '/admin/staff',
  requireAuth,
  requireRoles(ROLES.SUPER_ADMIN),
  validate({ body: createStaffSchema }),
  authCtrl.createStaffMember
);
router.patch(
  '/admin/staff/:id/permissions',
  requireAuth,
  requireRoles(ROLES.SUPER_ADMIN),
  validate({ body: updateStaffPermissionsSchema }),
  authCtrl.updateStaffPermissions
);

// [SECTION: Public Catalog, Scent Quiz, Reviews & Journal]
router.get('/products', productCtrl.listProducts);
router.get('/products/:slug', productCtrl.getProductBySlug);
router.post('/products/scent-finder', validate({ body: scentFinderSchema }), productCtrl.matchScentFinder);
router.post(
  '/products/:id/reviews',
  checkoutRateLimiter,
  validate({ body: createReviewSchema }),
  productCtrl.createProductReview
);
router.get('/journal', erpCtrl.listJournalPosts);
router.get('/journal/:slug', erpCtrl.getJournalPostBySlug);

// [SECTION: Express Checkout & Public Order Tracking]
router.post(
  '/checkout/calculate',
  validate({ body: calculateCheckoutSchema }),
  checkoutCtrl.calculateCheckout
);
router.post(
  '/checkout/incomplete',
  checkoutRateLimiter,
  validate({ body: incompleteOrderSchema }),
  checkoutCtrl.captureIncompleteOrder
);
router.post(
  '/checkout/order',
  checkoutRateLimiter,
  validate({ body: placeOrderSchema }),
  checkoutCtrl.placeExpressOrder
);
router.get('/orders/track', trackingRateLimiter, orderCtrl.trackPublicOrder);

// [SECTION: Admin Catalog & Inventory]
router.post(
  '/admin/products',
  requireAuth,
  requirePermission('inventory'),
  validate({ body: createProductSchema }),
  productCtrl.createProduct
);
router.patch(
  '/admin/products/:id',
  requireAuth,
  requirePermission('inventory'),
  validate({ body: updateProductSchema }),
  productCtrl.updateProduct
);
router.delete(
  '/admin/products/:id',
  requireAuth,
  requireRoles(ROLES.SUPER_ADMIN),
  productCtrl.deleteProduct
);

// [SECTION: Admin Orders, Fraud Check, Courier Dispatch & Incomplete Recovery]
router.get('/admin/orders', requireAuth, requirePermission('orders'), orderCtrl.listAdminOrders);
router.patch(
  '/admin/orders/:id/status',
  requireAuth,
  requirePermission('orders'),
  validate({ body: updateOrderStatusSchema }),
  orderCtrl.updateOrderStatus
);
router.post(
  '/admin/orders/:id/dispatch',
  requireAuth,
  requirePermission('orders'),
  validate({ body: dispatchCourierSchema }),
  orderCtrl.dispatchOrderCourier
);
router.delete(
  '/admin/orders/:id',
  requireAuth,
  requireRoles(ROLES.SUPER_ADMIN),
  orderCtrl.deleteAdminOrder
);
router.get(
  '/admin/fraud-check/:phone',
  requireAuth,
  requirePermission('orders'),
  orderCtrl.checkCustomerFraud
);
router.get(
  '/admin/incomplete-orders',
  requireAuth,
  requirePermission('incomplete'),
  orderCtrl.listIncompleteOrders
);
router.post(
  '/admin/incomplete-orders/:id/convert',
  requireAuth,
  requirePermission('incomplete'),
  orderCtrl.convertIncompleteOrder
);

// [SECTION: Showroom POS Mode]
router.post(
  '/admin/pos/sale',
  requireAuth,
  requirePermission('inventory'),
  validate({ body: posSaleSchema }),
  orderCtrl.createPosSale
);

// [SECTION: ERP Finance, Net Profit, Affiliates & Moderator KPIs]
router.get(
  '/admin/finance/profit',
  requireAuth,
  requirePermission('finance'),
  erpCtrl.getNetProfitReport
);
router.post(
  '/admin/finance/expenses',
  requireAuth,
  requirePermission('finance'),
  validate({ body: createExpenseSchema }),
  erpCtrl.addExpense
);
router.post(
  '/admin/finance/ad-spend',
  requireAuth,
  requirePermission('finance'),
  validate({ body: createAdSpendSchema }),
  erpCtrl.addAdSpend
);
router.delete(
  '/admin/finance/expenses/:id',
  requireAuth,
  requirePermission('finance'),
  erpCtrl.deleteExpense
);
router.delete(
  '/admin/finance/ad-spend/:id',
  requireAuth,
  requirePermission('finance'),
  erpCtrl.deleteAdSpend
);
router.get(
  '/admin/affiliates',
  requireAuth,
  requirePermission('affiliates'),
  erpCtrl.listAffiliates
);
router.post(
  '/admin/affiliates',
  requireAuth,
  requireRoles(ROLES.SUPER_ADMIN),
  validate({ body: createAffiliateSchema }),
  erpCtrl.createAffiliate
);
router.get(
  '/admin/moderators/kpi',
  requireAuth,
  requirePermission('affiliates'),
  erpCtrl.getModeratorKpis
);

// [SECTION: Tracking Hub, SEO/GEO Health Monitor & Journal CMS]
router.get(
  '/admin/tracking-config',
  requireAuth,
  requireRoles(ROLES.SUPER_ADMIN),
  erpCtrl.getTrackingConfig
);
router.put(
  '/admin/tracking-config',
  requireAuth,
  requireRoles(ROLES.SUPER_ADMIN),
  validate({ body: updateTrackingConfigSchema }),
  erpCtrl.updateTrackingConfig
);
router.get(
  '/admin/seo-health',
  requireAuth,
  requirePermission('seo'),
  erpCtrl.getSeoGeoHealth
);
router.post(
  '/admin/journal',
  requireAuth,
  requireRoles(ROLES.SUPER_ADMIN, ROLES.MODERATOR),
  validate({ body: createJournalPostSchema }),
  erpCtrl.createJournalPost
);

// [SECTION: Omnichannel XML/JSON Catalog Feeds]
router.get('/feeds/meta.xml', feedCtrl.getMetaFeed);
router.get('/feeds/google-merchant.xml', feedCtrl.getGoogleMerchantFeed);
router.get('/feeds/tiktok.json', feedCtrl.getTikTokFeed);

// [SECTION: HMAC-Verified Payment & Courier Webhooks]
router.post('/webhooks/payment/:gateway', webhookCtrl.handlePaymentWebhook);
router.post('/webhooks/courier/:provider', webhookCtrl.handleCourierWebhook);

export default router;
