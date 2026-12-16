/**
 * @file db.ts
 * @description MongoDB connection manager using Mongoose with strict indexing and graceful shutdown.
 * Inputs: `env.MONGODB_URI`.
 * Outputs: `connectDatabase()` and `disconnectDatabase()` async helpers.
 */

import mongoose from 'mongoose';
import { env } from './env';

// [SECTION: Mongoose Connection Options]
// Enforce strictQuery to prevent unintended filter operators in queries.
mongoose.set('strictQuery', true);

/**
 * Connects to MongoDB with retry-safe pooling options.
 */
export async function connectDatabase(): Promise<typeof mongoose> {
  try {
    const conn = await mongoose.connect(env.MONGODB_URI, {
      autoIndex: env.NODE_ENV !== 'production',
      maxPoolSize: 20,
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`[DB] Connected to MongoDB: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error('[DB ERROR] Failed to connect to MongoDB:', error);
    throw error;
  }
}

/**
 * Cleanly closes the MongoDB connection on process termination.
 */
export async function disconnectDatabase(): Promise<void> {
  await mongoose.connection.close();
  console.log('[DB] MongoDB connection closed.');
}
