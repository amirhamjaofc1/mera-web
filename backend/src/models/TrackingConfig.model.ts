/**
 * @file TrackingConfig.model.ts
 * @description Singleton-style configuration for Meta Pixel + CAPI, TikTok Events API, GA4, GTM,
 * and SMS/WhatsApp retention webhooks editable from the Admin Tracking Hub.
 */

import mongoose, { Document, Schema } from 'mongoose';

export interface ITrackingConfig extends Document {
  key: string;
  metaPixelId: string;
  metaCapiToken: string;
  tiktokPixelId: string;
  tiktokAccessToken: string;
  ga4MeasurementId: string;
  gtmContainerId: string;
  smsWebhookUrl: string;
  whatsappWebhookUrl: string;
  updatedBy: string;
  updatedAt: Date;
}

const TrackingConfigSchema = new Schema<ITrackingConfig>(
  {
    key: { type: String, default: 'default', unique: true },
    metaPixelId: { type: String, default: '' },
    metaCapiToken: { type: String, default: '' },
    tiktokPixelId: { type: String, default: '' },
    tiktokAccessToken: { type: String, default: '' },
    ga4MeasurementId: { type: String, default: '' },
    gtmContainerId: { type: String, default: '' },
    smsWebhookUrl: { type: String, default: '' },
    whatsappWebhookUrl: { type: String, default: '' },
    updatedBy: { type: String, default: 'SYSTEM' },
  },
  { timestamps: true }
);

export const TrackingConfigModel = mongoose.model<ITrackingConfig>(
  'TrackingConfig',
  TrackingConfigSchema
);
