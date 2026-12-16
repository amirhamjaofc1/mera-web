/**
 * @file auth.ts
 * @description Better Auth & RBAC role definitions, password hashing (Node scrypt),
 * and JWT/HTTP-only cookie session helpers for HOUSE OF MERA.
 * Inputs: User credentials, session tokens, and role constants.
 * Outputs: RBAC role types, permission matrix, password hash/verify, and JWT sign/verify helpers.
 */

import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { env } from './env';

// [SECTION: RBAC Role Definitions]
export const ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  MODERATOR: 'MODERATOR',
  ACCOUNTANT: 'ACCOUNTANT',
  WAREHOUSE: 'WAREHOUSE',
  CUSTOMER: 'CUSTOMER',
} as const;

export type UserRole = (typeof ROLES)[keyof typeof ROLES];

export const STAFF_ROLES: UserRole[] = [
  ROLES.SUPER_ADMIN,
  ROLES.MODERATOR,
  ROLES.ACCOUNTANT,
  ROLES.WAREHOUSE,
];

// [SECTION: Cookie & Token Configuration]
export const AUTH_COOKIE_NAME = 'mera_session';

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
}

/**
 * Hashes a plaintext password using Node's native `crypto.scryptSync` with a random 16-byte salt.
 * Avoids native C++ bcrypt compilation issues on Windows while maintaining strong security.
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derivedKey}`;
}

/**
 * Verifies a plaintext password against a stored `salt:hash` string in constant time.
 */
export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derivedKey = crypto.scryptSync(password, salt, 64);
  const keyBuffer = Buffer.from(keyHex, 'hex');
  if (derivedKey.length !== keyBuffer.length) return false;
  return crypto.timingSafeEqual(derivedKey, keyBuffer);
}

/**
 * Signs a session JWT for HTTP-only cookie and API authorization.
 */
export function signSessionToken(payload: SessionPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: '7d',
    issuer: 'house-of-mera',
    audience: 'house-of-mera-clients',
  });
}

/**
 * Verifies and decodes a session JWT. Returns null if invalid or expired.
 */
export function verifySessionToken(token: string): SessionPayload | null {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET, {
      issuer: 'house-of-mera',
      audience: 'house-of-mera-clients',
    }) as SessionPayload;
    return decoded;
  } catch {
    return null;
  }
}

/**
 * Computes cookie attributes suitable for development (HTTP) and production (HTTPS).
 */
export function getSessionCookieOptions() {
  const isProd = env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: (isProd ? 'strict' : 'lax') as 'strict' | 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  };
}
