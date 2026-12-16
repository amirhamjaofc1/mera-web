/**
 * @file error.middleware.ts
 * @description Centralized Express error handler & 404 fallback that prevents leaking stack traces in production.
 * Inputs: Express `err`, `req`, `res`, `next`.
 * Outputs: Standardized JSON error payload `{ success: false, message }`.
 */

import { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';

export class AppError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'AppError';
  }
}

/**
 * Handles unmatched API routes with HTTP 404.
 */
export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

/**
 * Global error-handling middleware.
 */
export function errorHandler(
  err: Error & { statusCode?: number; code?: number },
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error.';

  // Handle MongoDB duplicate key errors cleanly
  if (err.code === 11000) {
    statusCode = 409;
    message = 'A record with this unique identifier already exists.';
  }

  if (env.NODE_ENV === 'production' && statusCode === 500) {
    message = 'An unexpected server error occurred.';
  }

  if (statusCode >= 500) {
    console.error('[SERVER ERROR]', err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(env.NODE_ENV !== 'production' && statusCode >= 500 ? { stack: err.stack } : {}),
  });
}
