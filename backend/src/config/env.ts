/**
 * @file env.ts
 * @description Zod-validated environment configuration for the HOUSE OF MERA backend.
 * Inputs: process.env variables (loaded via dotenv).
 * Outputs: Strongly-typed `env` object with safe demo defaults for local development.
 */

import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

// [SECTION: Environment Validation Schema]
// Validates all required configuration keys and supplies safe demo fallbacks.
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  APP_URL: z.string().url().default('http://localhost:3000'),
  API_URL: z.string().url().default('http://localhost:5000'),
  CORS_ORIGINS: z.string().default('http://localhost:3000,http://127.0.0.1:3000'),

  MONGODB_URI: z.string().min(1).default('mongodb://127.0.0.1:27017/house_of_mera'),

  BETTER_AUTH_SECRET: z
    .string()
    .min(16)
    .default('mera-demo-better-auth-secret-key-min-32-chars-change-me'),
  JWT_SECRET: z
    .string()
    .min(16)
    .default('mera-demo-jwt-secret-key-min-32-chars-change-me'),
  WEBHOOK_HMAC_SECRET: z
    .string()
    .min(8)
    .default('mera-demo-webhook-hmac-secret-change-me'),

  // Courier integrations (demo-* triggers built-in sandbox mode)
  STEADFAST_API_KEY: z.string().default('demo-steadfast-api-key'),
  STEADFAST_SECRET_KEY: z.string().default('demo-steadfast-secret-key'),
  STEADFAST_BASE_URL: z.string().default('https://portal.packzy.com/api/v1'),

  PATHAO_CLIENT_ID: z.string().default('demo-pathao-client-id'),
  PATHAO_CLIENT_SECRET: z.string().default('demo-pathao-client-secret'),
  PATHAO_BASE_URL: z.string().default('https://api-hermes.pathao.com'),

  REDX_API_TOKEN: z.string().default('demo-redx-api-token'),
  REDX_BASE_URL: z.string().default('https://openapi.redx.com.bd/v1.0.0-beta'),

  // Payment gateways
  BKASH_APP_KEY: z.string().default('demo-bkash-app-key'),
  BKASH_APP_SECRET: z.string().default('demo-bkash-app-secret'),
  NAGAD_MERCHANT_ID: z.string().default('demo-nagad-merchant-id'),
  SSLCOMMERZ_STORE_ID: z.string().default('demo-ssl-store-id'),
  SSLCOMMERZ_STORE_PASS: z.string().default('demo-ssl-store-pass'),

  // Omnichannel tracking & notifications
  META_PIXEL_ID: z.string().default('demo-meta-pixel-id'),
  META_CAPI_TOKEN: z.string().default('demo-meta-capi-token'),
  TIKTOK_PIXEL_ID: z.string().default('demo-tiktok-pixel-id'),
  TIKTOK_ACCESS_TOKEN: z.string().default('demo-tiktok-access-token'),
  SMS_WEBHOOK_URL: z.string().default('https://example.com/demo-sms-webhook'),
  WHATSAPP_WEBHOOK_URL: z.string().default('https://example.com/demo-whatsapp-webhook'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('[ENV ERROR] Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = {
  ...parsed.data,
  corsOriginList: parsed.data.CORS_ORIGINS.split(',').map((o) => o.trim()).filter(Boolean),
};
