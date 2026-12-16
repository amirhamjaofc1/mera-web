/**
 * @file rateLimit.middleware.ts
 * @description Express rate limiters protecting authentication, checkout, incomplete-order capture,
 * and public order tracking endpoints from brute-force and spam attacks.
 * Inputs: Client IP address.
 * Outputs: HTTP 429 Too Many Requests when threshold is exceeded.
 */

import rateLimit from 'express-rate-limit';

// [SECTION: Auth Rate Limiter]
// Strict limit on login/register attempts (15 requests per 15 minutes per IP).
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again in 15 minutes.',
  },
});

// [SECTION: Checkout & Lead Capture Limiter]
// Prevents fake order spam while allowing legitimate debounced abandoned-cart updates.
export const checkoutRateLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 45,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many checkout requests from this IP. Please wait a few minutes.',
  },
});

// [SECTION: Order Tracking Limiter]
// Prevents enumeration of order numbers or customer phone numbers.
export const trackingRateLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many tracking lookups. Please wait a few minutes.',
  },
});

// [SECTION: General API Limiter]
export const generalApiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 180,
  standardHeaders: true,
  legacyHeaders: false,
});
