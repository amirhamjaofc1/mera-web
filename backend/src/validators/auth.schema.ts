/**
 * @file auth.schema.ts
 * @description Zod schemas for login, customer registration, and SUPER_ADMIN staff/permission management.
 */

import { z } from 'zod';
import { ROLES } from '../config/auth';

export const loginSchema = z.object({
  email: z.string().email('Valid email is required.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters.').max(80),
  email: z.string().email('Valid email is required.'),
  phone: z
    .string()
    .regex(/^(?:\+?88)?01[3-9]\d{8}$/, 'Valid Bangladesh mobile number required (01XXXXXXXXX).')
    .optional(),
  password: z.string().min(8, 'Password must be at least 8 characters.').max(128),
});

export const updateRoleSchema = z.object({
  role: z.enum([
    ROLES.SUPER_ADMIN,
    ROLES.MODERATOR,
    ROLES.ACCOUNTANT,
    ROLES.WAREHOUSE,
    ROLES.CUSTOMER,
  ]),
});

const erpPermissionEnum = z.enum([
  'orders',
  'incomplete',
  'inventory',
  'finance',
  'affiliates',
  'tracking',
  'seo',
]);

export const createStaffSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  role: z.enum([ROLES.MODERATOR, ROLES.ACCOUNTANT, ROLES.WAREHOUSE]),
  permissions: z.array(erpPermissionEnum).default([]),
});

export const updateStaffPermissionsSchema = z.object({
  role: z.enum([ROLES.MODERATOR, ROLES.ACCOUNTANT, ROLES.WAREHOUSE]).optional(),
  permissions: z.array(erpPermissionEnum).optional(),
  isActive: z.boolean().optional(),
});
