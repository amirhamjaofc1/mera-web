/**
 * @file product.controller.ts
 * @description Product catalog, Scent Finder Quiz matcher, verified reviews, and admin CRUD with AuditLog.
 */

import { NextFunction, Request, Response } from 'express';
import { recordAuditLog } from '../middleware/audit.middleware';
import { AppError } from '../middleware/error.middleware';
import { ProductModel } from '../models/Product.model';
import { ReviewModel } from '../models/Review.model';

/**
 * GET /api/v1/products
 */
export async function listProducts(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { family, collection, occasion, search, featured } = req.query;
    const filter: Record<string, unknown> = { isActive: true };

    if (typeof family === 'string' && family) filter.fragranceFamily = family;
    if (typeof collection === 'string' && collection) filter.collections = collection;
    if (typeof occasion === 'string' && occasion) filter.occasions = occasion;
    if (featured === 'true') filter.isFeatured = true;
    if (typeof search === 'string' && search.trim()) {
      filter.$text = { $search: search.trim() };
    }

    const products = await ProductModel.find(filter).sort({ isFeatured: -1, createdAt: -1 }).lean();
    res.json({ success: true, count: products.length, data: products });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/v1/products/:slug
 */
export async function getProductBySlug(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const product = await ProductModel.findOne({ slug: req.params.slug, isActive: true }).lean();
    if (!product) throw new AppError('Fragrance not found.', 404);

    const reviews = await ReviewModel.find({ productId: product._id, isApproved: true })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    res.json({ success: true, data: { product, reviews } });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/v1/products/scent-finder
 * Matches perfumes to customer preferences from the interactive Scent Finder Quiz.
 */
export async function matchScentFinder(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { fragranceFamily, occasion, projection } = req.body;
    const allActive = await ProductModel.find({ isActive: true }).lean();

    const scored = allActive.map((product) => {
      let matchScore = 50;
      if (fragranceFamily && product.fragranceFamily === fragranceFamily) matchScore += 30;
      if (occasion && product.occasions.includes(occasion)) matchScore += 15;
      if (projection && product.sillage === projection) matchScore += 10;
      return { product, matchScore };
    });

    scored.sort((a, b) => b.matchScore - a.matchScore);
    res.json({
      success: true,
      recommendations: scored.slice(0, 3).map((s) => ({
        ...s.product,
        matchScore: Math.min(99, s.matchScore),
      })),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/v1/products/:id/reviews
 */
export async function createProductReview(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const product = await ProductModel.findById(req.params.id);
    if (!product) throw new AppError('Product not found.', 404);

    const review = await ReviewModel.create({
      productId: product._id,
      authorName: req.body.authorName,
      phone: req.body.phone,
      rating: req.body.rating,
      title: req.body.title,
      comment: req.body.comment,
      photoUrl: req.body.photoUrl || undefined,
      isVerifiedPurchase: Boolean(req.body.phone),
      isApproved: true,
    });

    // Recompute aggregate rating
    const stats = await ReviewModel.aggregate([
      { $match: { productId: product._id, isApproved: true } },
      { $group: { _id: '$productId', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]);
    if (stats[0]) {
      product.ratingAvg = Number(stats[0].avg.toFixed(1));
      product.reviewCount = stats[0].count;
      await product.save();
    }

    res.status(201).json({ success: true, data: review });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/v1/admin/products
 */
export async function createProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const product = await ProductModel.create(req.body);
    await recordAuditLog({
      req,
      action: 'PRICE_EDIT',
      targetCollection: 'Product',
      targetId: product._id.toString(),
      after: { name: product.name, variants: product.variants },
    });
    res.status(201).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/v1/admin/products/:id
 */
export async function updateProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const existing = await ProductModel.findById(req.params.id).lean();
    if (!existing) throw new AppError('Product not found.', 404);

    const updated = await ProductModel.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).lean();

    await recordAuditLog({
      req,
      action: 'PRICE_EDIT',
      targetCollection: 'Product',
      targetId: String(req.params.id),
      before: { variants: existing.variants },
      after: { variants: updated?.variants },
    });

    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/v1/admin/products/:id
 */
export async function deleteProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const deleted = await ProductModel.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    ).lean();
    if (!deleted) throw new AppError('Product not found.', 404);
    res.json({ success: true, message: 'Product archived.' });
  } catch (error) {
    next(error);
  }
}
