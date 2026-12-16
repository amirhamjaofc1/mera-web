/**
 * @file auth.middleware.ts
 * @description Express middleware for authenticating requests via HTTP-only cookies or Bearer JWT,
 * enforcing RBAC roles, and checking dynamic per-user ERP module permissions.
 */

import { NextFunction, Request, Response } from 'express';
import { AUTH_COOKIE_NAME, ROLES, SessionPayload, UserRole, verifySessionToken } from '../config/auth';
import { DEFAULT_ROLE_PERMISSIONS, ErpPermission, UserModel } from '../models/User.model';

declare global {
  namespace Express {
    interface Request {
      user?: SessionPayload;
    }
  }
}

function extractToken(req: Request): string | null {
  const cookieToken = req.cookies?.[AUTH_COOKIE_NAME];
  if (typeof cookieToken === 'string' && cookieToken.length > 0) {
    return cookieToken;
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const token = extractToken(req);
  if (!token) {
    res.status(401).json({ success: false, message: 'Authentication required.' });
    return;
  }

  const payload = verifySessionToken(token);
  if (!payload) {
    res.status(401).json({ success: false, message: 'Invalid or expired session.' });
    return;
  }

  req.user = payload;
  next();
}

export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  const token = extractToken(req);
  if (token) {
    const payload = verifySessionToken(token);
    if (payload) {
      req.user = payload;
    }
  }
  next();
}

export function requireRoles(...allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required.' });
      return;
    }
    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${allowedRoles.join(' or ')}.`,
      });
      return;
    }
    next();
  };
}

/**
 * Enforces dynamic per-user ERP module permission (SUPER_ADMIN always bypasses).
 */
export function requirePermission(permission: ErpPermission) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required.' });
      return;
    }
    if (req.user.role === ROLES.SUPER_ADMIN) {
      next();
      return;
    }

    const dbUser = await UserModel.findById(req.user.userId)
      .select('role permissions isActive')
      .lean();

    if (!dbUser || !dbUser.isActive) {
      res.status(403).json({ success: false, message: 'Staff account is disabled.' });
      return;
    }

    const effectivePerms =
      dbUser.permissions && dbUser.permissions.length > 0
        ? dbUser.permissions
        : DEFAULT_ROLE_PERMISSIONS[dbUser.role] || [];

    if (!effectivePerms.includes(permission)) {
      res.status(403).json({
        success: false,
        message: `Access denied: "${permission}" permission not granted by Super Admin.`,
      });
      return;
    }

    next();
  };
}
