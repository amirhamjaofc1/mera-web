/**
 * @file app.ts
 * @description Configures the Express application with enterprise security hardening:
 *  - `helmet` HTTP security headers
 *  - Strict CORS whitelist
 *  - `express-mongo-sanitize` NoSQL injection defense
 *  - `cookie-parser` for HTTP-only session cookies
 *  - General API rate limiter
 *  - `/api/v1` REST routes & centralized error handlers
 */

import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import mongoSanitize from 'express-mongo-sanitize';
import helmet from 'helmet';
import { env } from './config/env';
import { errorHandler, notFoundHandler } from './middleware/error.middleware';
import { generalApiLimiter } from './middleware/rateLimit.middleware';
import apiRouter from './routes';

export function createApp(): express.Application {
  const app = express();

  // [SECTION: Proxy & Security Headers]
  app.set('trust proxy', 1);
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  // [SECTION: Strict CORS Whitelist]
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || env.corsOriginList.includes(origin)) {
          callback(null, true);
        } else {
          callback(new Error(`CORS blocked for origin: ${origin}`));
        }
      },
      credentials: true,
    })
  );

  // [SECTION: Body Parsing, Cookies & NoSQL Injection Defense]
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  app.use(cookieParser());
  app.use(mongoSanitize());

  // [SECTION: Rate Limiting & API Routes]
  app.use('/api/v1', generalApiLimiter, apiRouter);

  // [SECTION: 404 & Centralized Error Handling]
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
