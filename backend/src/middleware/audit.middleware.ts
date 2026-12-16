/**
 * @file audit.middleware.ts
 * @description Audit logging service/helper for recording sensitive administrative actions
 * (price edits, order deletions, courier dispatches, role changes, POS sales, config updates)
 * into the `AuditLog` MongoDB collection.
 * Inputs: Actor details, action type, target collection/ID, before/after snapshots, IP address.
 * Outputs: Persisted `AuditLog` document.
 */

import { Request } from 'express';
import { AuditLogModel, AuditAction } from '../models/AuditLog.model';

interface RecordAuditInput {
  req: Request;
  action: AuditAction;
  targetCollection: string;
  targetId: string;
  before?: Record<string, unknown> | null;
  after?: Record<string, unknown> | null;
}

/**
 * Persists an immutable audit trail entry for sensitive ERP or admin actions.
 * Fails silently with console error so primary business operations are never blocked by log I/O.
 */
export async function recordAuditLog({
  req,
  action,
  targetCollection,
  targetId,
  before = null,
  after = null,
}: RecordAuditInput): Promise<void> {
  try {
    await AuditLogModel.create({
      actorId: req.user?.userId || 'SYSTEM',
      actorEmail: req.user?.email || 'system@houseofmera.com',
      actorRole: req.user?.role || 'SYSTEM',
      action,
      targetCollection,
      targetId,
      before,
      after,
      ipAddress: req.ip || req.socket.remoteAddress || 'unknown',
    });
  } catch (error) {
    console.error('[AUDIT LOG ERROR] Failed to record audit entry:', error);
  }
}
