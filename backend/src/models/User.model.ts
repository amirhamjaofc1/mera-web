/**
 * @file User.model.ts
 * @description Mongoose schema for HOUSE OF MERA users (Staff RBAC accounts and Customers),
 * including dynamic per-staff module `permissions` editable exclusively by SUPER_ADMIN.
 */

import mongoose, { Document, Schema } from 'mongoose';
import { ROLES, UserRole } from '../config/auth';

export type ErpPermission =
  | 'orders'
  | 'incomplete'
  | 'inventory'
  | 'finance'
  | 'affiliates'
  | 'tracking'
  | 'seo';

export const ALL_ERP_PERMISSIONS: ErpPermission[] = [
  'orders',
  'incomplete',
  'inventory',
  'finance',
  'affiliates',
  'tracking',
  'seo',
];

export const DEFAULT_ROLE_PERMISSIONS: Record<UserRole, ErpPermission[]> = {
  SUPER_ADMIN: [...ALL_ERP_PERMISSIONS],
  MODERATOR: ['orders', 'incomplete', 'inventory', 'seo'],
  ACCOUNTANT: ['finance', 'affiliates'],
  WAREHOUSE: ['orders', 'inventory'],
  CUSTOMER: [],
};

export interface IUser extends Document {
  name: string;
  email: string;
  phone?: string;
  passwordHash: string;
  role: UserRole;
  permissions: ErpPermission[];
  loyaltyPoints: number;
  walletBalance: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, trim: true, index: true },
    passwordHash: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: Object.values(ROLES),
      default: ROLES.CUSTOMER,
      index: true,
    },
    permissions: {
      type: [String],
      enum: ALL_ERP_PERMISSIONS,
      default: [],
    },
    loyaltyPoints: { type: Number, default: 0, min: 0 },
    walletBalance: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const UserModel = mongoose.model<IUser>('User', UserSchema);
