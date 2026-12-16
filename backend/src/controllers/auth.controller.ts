/**
 * @file auth.controller.ts
 * @description Authentication & RBAC session endpoints + SUPER_ADMIN-only Staff/Moderator
 * permission management.
 */

import { Request, Response, NextFunction } from 'express';
import {
  AUTH_COOKIE_NAME,
  getSessionCookieOptions,
  hashPassword,
  ROLES,
  signSessionToken,
  verifyPassword,
} from '../config/auth';
import { recordAuditLog } from '../middleware/audit.middleware';
import { AppError } from '../middleware/error.middleware';
import {
  ALL_ERP_PERMISSIONS,
  DEFAULT_ROLE_PERMISSIONS,
  UserModel,
} from '../models/User.model';

function resolvePermissions(role: keyof typeof DEFAULT_ROLE_PERMISSIONS, stored?: string[]) {
  if (role === ROLES.SUPER_ADMIN) return [...ALL_ERP_PERMISSIONS];
  if (stored && stored.length > 0) return stored;
  return DEFAULT_ROLE_PERMISSIONS[role] || [];
}

/**
 * POST /api/v1/auth/register
 */
export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { name, email, phone, password } = req.body;
    const existing = await UserModel.findOne({ email: email.toLowerCase() }).lean();
    if (existing) {
      throw new AppError('An account with this email already exists.', 409);
    }

    const user = await UserModel.create({
      name,
      email: email.toLowerCase(),
      phone,
      passwordHash: hashPassword(password),
      role: ROLES.CUSTOMER,
      permissions: [],
    });

    const token = signSessionToken({
      userId: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
    });

    res.cookie(AUTH_COOKIE_NAME, token, getSessionCookieOptions());
    res.status(201).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        permissions: [],
      },
      token,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/v1/auth/login
 */
export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password } = req.body;
    const user = await UserModel.findOne({ email: email.toLowerCase(), isActive: true }).select(
      '+passwordHash'
    );
    if (!user || !verifyPassword(password, user.passwordHash)) {
      throw new AppError('Invalid email or password.', 401);
    }

    const token = signSessionToken({
      userId: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
    });

    const permissions = resolvePermissions(user.role, user.permissions);
    res.cookie(AUTH_COOKIE_NAME, token, getSessionCookieOptions());
    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        permissions,
        loyaltyPoints: user.loyaltyPoints,
      },
      token,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/v1/auth/logout
 */
export function logout(_req: Request, res: Response): void {
  res.clearCookie(AUTH_COOKIE_NAME, { path: '/' });
  res.json({ success: true, message: 'Logged out successfully.' });
}

/**
 * GET /api/v1/auth/me
 */
export async function getCurrentUser(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated.' });
      return;
    }
    const user = await UserModel.findById(req.user.userId).lean();
    if (!user || !user.isActive) {
      res.status(401).json({ success: false, message: 'Account not found or disabled.' });
      return;
    }
    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        permissions: resolvePermissions(user.role, user.permissions),
        loyaltyPoints: user.loyaltyPoints,
        walletBalance: user.walletBalance,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/v1/admin/users/:id/role (SUPER_ADMIN only)
 */
export async function updateUserRole(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const target = await UserModel.findById(req.params.id);
    if (!target) throw new AppError('User not found.', 404);

    const previousRole = target.role;
    target.role = req.body.role;
    await target.save();

    await recordAuditLog({
      req,
      action: 'ROLE_CHANGE',
      targetCollection: 'User',
      targetId: target._id.toString(),
      before: { role: previousRole },
      after: { role: target.role },
    });

    res.json({ success: true, data: { id: target._id, email: target.email, role: target.role } });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/v1/admin/staff (SUPER_ADMIN only)
 */
export async function listStaffMembers(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const staff = await UserModel.find({
      role: { $in: [ROLES.SUPER_ADMIN, ROLES.MODERATOR, ROLES.ACCOUNTANT, ROLES.WAREHOUSE] },
    })
      .select('name email role permissions isActive createdAt')
      .sort({ createdAt: 1 })
      .lean();

    const data = staff.map((s) => ({
      ...s,
      permissions: resolvePermissions(s.role, s.permissions),
    }));

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/v1/admin/staff (SUPER_ADMIN only)
 */
export async function createStaffMember(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { name, email, password, role, permissions } = req.body;
    const existing = await UserModel.findOne({ email: email.toLowerCase() }).lean();
    if (existing) throw new AppError('Staff email already exists.', 409);

    const staff = await UserModel.create({
      name,
      email: email.toLowerCase(),
      passwordHash: hashPassword(password),
      role,
      permissions: permissions.length > 0 ? permissions : DEFAULT_ROLE_PERMISSIONS[role as keyof typeof DEFAULT_ROLE_PERMISSIONS],
      isActive: true,
    });

    await recordAuditLog({
      req,
      action: 'ROLE_CHANGE',
      targetCollection: 'User',
      targetId: staff._id.toString(),
      after: { email: staff.email, role: staff.role, permissions: staff.permissions },
    });

    res.status(201).json({
      success: true,
      data: {
        _id: staff._id,
        name: staff.name,
        email: staff.email,
        role: staff.role,
        permissions: staff.permissions,
        isActive: staff.isActive,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/v1/admin/staff/:id/permissions (SUPER_ADMIN only)
 */
export async function updateStaffPermissions(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const target = await UserModel.findById(req.params.id);
    if (!target) throw new AppError('Staff member not found.', 404);
    if (target.role === ROLES.SUPER_ADMIN) {
      throw new AppError('Main Super Admin permissions cannot be restricted.', 400);
    }

    const before = {
      role: target.role,
      permissions: target.permissions,
      isActive: target.isActive,
    };

    if (req.body.role) target.role = req.body.role;
    if (Array.isArray(req.body.permissions)) target.permissions = req.body.permissions;
    if (typeof req.body.isActive === 'boolean') target.isActive = req.body.isActive;
    await target.save();

    await recordAuditLog({
      req,
      action: 'ROLE_CHANGE',
      targetCollection: 'User',
      targetId: target._id.toString(),
      before,
      after: {
        role: target.role,
        permissions: target.permissions,
        isActive: target.isActive,
      },
    });

    res.json({
      success: true,
      data: {
        _id: target._id,
        name: target.name,
        email: target.email,
        role: target.role,
        permissions: target.permissions,
        isActive: target.isActive,
      },
    });
  } catch (error) {
    next(error);
  }
}
