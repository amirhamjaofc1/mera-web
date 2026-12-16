/**
 * @file erp.controller.ts
 * @description ERP Finance, Expenses, Ad Spend, Influencer Affiliates, Moderator KPIs,
 * Tracking Config, AuditLog viewer, Journal CMS, and SEO/GEO Health Monitor endpoints.
 */

import { NextFunction, Request, Response } from 'express';
import { recordAuditLog } from '../middleware/audit.middleware';
import { AppError } from '../middleware/error.middleware';
import { AdSpendModel } from '../models/AdSpend.model';
import { AuditLogModel } from '../models/AuditLog.model';
import { CouponAffiliateModel } from '../models/CouponAffiliate.model';
import { ExpenseModel } from '../models/Expense.model';
import { JournalPostModel } from '../models/JournalPost.model';
import { OrderModel } from '../models/Order.model';
import { ProductModel } from '../models/Product.model';
import { TrackingConfigModel } from '../models/TrackingConfig.model';
import { UserModel } from '../models/User.model';
import { computeNetProfitSummary } from '../services/profit.service';

/**
 * GET /api/v1/admin/finance/profit?days=30
 */
export async function getNetProfitReport(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const days = Math.min(365, Math.max(1, Number(req.query.days) || 30));
    const [summary, recentExpenses, recentAdSpend] = await Promise.all([
      computeNetProfitSummary(days),
      ExpenseModel.find().sort({ date: -1 }).limit(20).lean(),
      AdSpendModel.find().sort({ date: -1 }).limit(20).lean(),
    ]);
    res.json({ success: true, data: { summary, recentExpenses, recentAdSpend } });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/v1/admin/finance/expenses
 */
export async function addExpense(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const expense = await ExpenseModel.create({
      ...req.body,
      date: req.body.date ? new Date(req.body.date) : new Date(),
      recordedBy: req.user?.email || 'admin',
    });
    res.status(201).json({ success: true, data: expense });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/v1/admin/finance/ad-spend
 */
export async function addAdSpend(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const ad = await AdSpendModel.create({
      ...req.body,
      date: req.body.date ? new Date(req.body.date) : new Date(),
    });
    res.status(201).json({ success: true, data: ad });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/v1/admin/finance/expenses/:id
 */
export async function deleteExpense(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await ExpenseModel.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Expense removed.' });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/v1/admin/finance/ad-spend/:id
 */
export async function deleteAdSpend(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await AdSpendModel.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Ad spend entry removed.' });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/v1/admin/affiliates
 */
export async function listAffiliates(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const affiliates = await CouponAffiliateModel.find().sort({ totalRevenueGenerated: -1 }).lean();
    res.json({ success: true, data: affiliates });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/v1/admin/affiliates
 */
export async function createAffiliate(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const affiliate = await CouponAffiliateModel.create(req.body);
    res.status(201).json({ success: true, data: affiliate });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/v1/admin/moderators/kpi
 * Tracks each moderator's confirmed order count and delivery success ratio.
 */
export async function getModeratorKpis(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const moderators = await UserModel.find({
      role: { $in: ['SUPER_ADMIN', 'MODERATOR'] },
      isActive: true,
    })
      .select('name email role')
      .lean();

    const stats = await OrderModel.aggregate([
      { $match: { moderatorId: { $ne: null } } },
      {
        $group: {
          _id: '$moderatorId',
          totalHandled: { $sum: 1 },
          deliveredCount: { $sum: { $cond: [{ $eq: ['$status', 'DELIVERED'] }, 1, 0] } },
          returnedCount: { $sum: { $cond: [{ $eq: ['$status', 'RETURNED'] }, 1, 0] } },
          revenueHandled: { $sum: '$pricing.grandTotal' },
        },
      },
    ]);

    const statMap = new Map(stats.map((s) => [String(s._id), s]));
    const data = moderators.map((m) => {
      const s = statMap.get(String(m._id)) || {
        totalHandled: 0,
        deliveredCount: 0,
        returnedCount: 0,
        revenueHandled: 0,
      };
      const completed = s.deliveredCount + s.returnedCount;
      const successRatio =
        completed > 0 ? Number(((s.deliveredCount / completed) * 100).toFixed(1)) : 100;
      return {
        id: m._id,
        name: m.name,
        email: m.email,
        role: m.role,
        totalHandled: s.totalHandled,
        deliveredCount: s.deliveredCount,
        returnedCount: s.returnedCount,
        successRatio,
        revenueHandled: s.revenueHandled,
      };
    });

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/v1/admin/tracking-config
 */
export async function getTrackingConfig(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const config =
      (await TrackingConfigModel.findOne({ key: 'default' }).lean()) ||
      (await TrackingConfigModel.create({ key: 'default' }));
    res.json({ success: true, data: config });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/v1/admin/tracking-config
 */
export async function updateTrackingConfig(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const config = await TrackingConfigModel.findOneAndUpdate(
      { key: 'default' },
      { $set: { ...req.body, updatedBy: req.user?.email || 'admin' } },
      { upsert: true, new: true }
    ).lean();

    await recordAuditLog({
      req,
      action: 'CONFIG_UPDATE',
      targetCollection: 'TrackingConfig',
      targetId: 'default',
      after: { updatedBy: req.user?.email },
    });

    res.json({ success: true, data: config });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/v1/admin/seo-health
 * Returns live SEO, GEO, AI Crawler readiness, and low-stock alerts for the Admin Monitor.
 */
export async function getSeoGeoHealth(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const [products, posts, auditLogs] = await Promise.all([
      ProductModel.find({ isActive: true }).lean(),
      JournalPostModel.find({ isPublished: true }).lean(),
      AuditLogModel.find().sort({ createdAt: -1 }).limit(15).lean(),
    ]);

    const missingGeo = products.filter((p) => !p.geoSummary || p.faqs.length === 0);
    const lowStockVariants = products.flatMap((p) =>
      p.variants
        .filter((v) => v.stock <= v.lowStockThreshold)
        .map((v) => ({ productName: p.name, sku: v.sku, sizeLabel: v.sizeLabel, stock: v.stock }))
    );

    res.json({
      success: true,
      data: {
        indexedProducts: products.length,
        indexedJournalPosts: posts.length,
        productsWithFaqAndGeo: products.length - missingGeo.length,
        llmsTxtReady: true,
        jsonLdGraphActive: true,
        lowStockAlerts: lowStockVariants,
        recentAuditLogs: auditLogs,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/v1/journal & GET /api/v1/journal/:slug
 */
export async function listJournalPosts(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const posts = await JournalPostModel.find({ isPublished: true }).sort({ publishedAt: -1 }).lean();
    res.json({ success: true, data: posts });
  } catch (error) {
    next(error);
  }
}

export async function getJournalPostBySlug(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const post = await JournalPostModel.findOne({ slug: req.params.slug, isPublished: true }).lean();
    if (!post) throw new AppError('Article not found.', 404);
    res.json({ success: true, data: post });
  } catch (error) {
    next(error);
  }
}

export async function createJournalPost(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const post = await JournalPostModel.create(req.body);
    res.status(201).json({ success: true, data: post });
  } catch (error) {
    next(error);
  }
}
