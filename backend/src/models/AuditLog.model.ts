/**
 * @file AuditLog.model.ts
 * @description Immutable audit trail for sensitive admin & ERP actions.
 */

import mongoose, { Document, Schema } from 'mongoose';

export type AuditAction =
  | 'PRICE_EDIT'
  | 'STOCK_EDIT'
  | 'ORDER_DELETE'
  | 'ORDER_STATUS_CHANGE'
  | 'COURIER_DISPATCH'
  | 'ROLE_CHANGE'
  | 'POS_SALE'
  | 'CONFIG_UPDATE';

export interface IAuditLog extends Document {
  actorId: string;
  actorEmail: string;
  actorRole: string;
  action: AuditAction;
  targetCollection: string;
  targetId: string;
  before?: Record<string, unknown> | null;
  after?: Record<string, unknown> | null;
  ipAddress: string;
  createdAt: Date;
}

const AuditLogSchema = new Schema<IAuditLog>(
  {
    actorId: { type: String, required: true, index: true },
    actorEmail: { type: String, required: true },
    actorRole: { type: String, required: true },
    action: {
      type: String,
      enum: [
        'PRICE_EDIT',
        'STOCK_EDIT',
        'ORDER_DELETE',
        'ORDER_STATUS_CHANGE',
        'COURIER_DISPATCH',
        'ROLE_CHANGE',
        'POS_SALE',
        'CONFIG_UPDATE',
      ],
      required: true,
      index: true,
    },
    targetCollection: { type: String, required: true },
    targetId: { type: String, required: true },
    before: { type: Schema.Types.Mixed, default: null },
    after: { type: Schema.Types.Mixed, default: null },
    ipAddress: { type: String, required: true },
  },
  { timestamps: true }
);

AuditLogSchema.index({ createdAt: -1 });

export const AuditLogModel = mongoose.model<IAuditLog>('AuditLog', AuditLogSchema);
