/**
 * @file CourierDispatch.model.ts
 * @description Logs every 1-click courier dispatch (Steadfast, Pathao, RedX) with consignment ID & response.
 */

import mongoose, { Document, Schema } from 'mongoose';

export interface ICourierDispatch extends Document {
  orderId: mongoose.Types.ObjectId;
  provider: 'STEADFAST' | 'PATHAO' | 'REDX';
  consignmentId: string;
  trackingCode: string;
  payload: Record<string, unknown>;
  response: Record<string, unknown>;
  dispatchedBy: string;
  createdAt: Date;
}

const CourierDispatchSchema = new Schema<ICourierDispatch>(
  {
    orderId: { type: Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
    provider: { type: String, enum: ['STEADFAST', 'PATHAO', 'REDX'], required: true },
    consignmentId: { type: String, required: true },
    trackingCode: { type: String, required: true, index: true },
    payload: { type: Schema.Types.Mixed, default: {} },
    response: { type: Schema.Types.Mixed, default: {} },
    dispatchedBy: { type: String, required: true },
  },
  { timestamps: true }
);

export const CourierDispatchModel = mongoose.model<ICourierDispatch>(
  'CourierDispatch',
  CourierDispatchSchema
);
