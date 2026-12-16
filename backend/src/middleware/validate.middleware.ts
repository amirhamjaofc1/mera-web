/**
 * @file validate.middleware.ts
 * @description Zod validation & XSS sanitization middleware for request body, query, and params.
 * Inputs: Zod schemas for `body`, `query`, and/or `params`.
 * Outputs: Replaces `req.body`/`req.query`/`req.params` with validated, sanitized data or returns 400.
 */

import { NextFunction, Request, Response } from 'express';
import xss from 'xss';
import { ZodError, ZodSchema } from 'zod';

interface ValidationSchemas {
  body?: ZodSchema;
  query?: ZodSchema;
  params?: ZodSchema;
}

/**
 * Recursively sanitizes string values inside objects/arrays using `xss` to neutralize HTML/script payloads.
 */
function sanitizeDeep<T>(value: T): T {
  if (typeof value === 'string') {
    return xss(value.trim()) as unknown as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeDeep(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const sanitized: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      sanitized[k] = sanitizeDeep(v);
    }
    return sanitized as T;
  }
  return value;
}

/**
 * Validates and sanitizes incoming Express request segments against Zod schemas.
 */
export function validate(schemas: ValidationSchemas) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      if (schemas.body) {
        const cleanBody = sanitizeDeep(req.body);
        req.body = schemas.body.parse(cleanBody);
      }
      if (schemas.query) {
        const cleanQuery = sanitizeDeep(req.query);
        req.query = schemas.query.parse(cleanQuery);
      }
      if (schemas.params) {
        const cleanParams = sanitizeDeep(req.params);
        req.params = schemas.params.parse(cleanParams);
      }
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({
          success: false,
          message: 'Validation failed.',
          errors: error.errors.map((e) => ({
            path: e.path.join('.'),
            message: e.message,
          })),
        });
        return;
      }
      next(error);
    }
  };
}
