/**
 * @file feed.controller.ts
 * @description Serves XML & JSON Product Catalog Feeds for Meta Catalog, Google Merchant Center, and TikTok Shop.
 */

import { NextFunction, Request, Response } from 'express';
import { generateCatalogXmlFeed, generateTikTokJsonFeed } from '../services/feed.service';

export async function getMetaFeed(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const xml = await generateCatalogXmlFeed('META');
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.send(xml);
  } catch (error) {
    next(error);
  }
}

export async function getGoogleMerchantFeed(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const xml = await generateCatalogXmlFeed('GOOGLE');
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.send(xml);
  } catch (error) {
    next(error);
  }
}

export async function getTikTokFeed(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const items = await generateTikTokJsonFeed();
    res.json({ success: true, currency: 'BDT', count: items.length, items });
  } catch (error) {
    next(error);
  }
}
