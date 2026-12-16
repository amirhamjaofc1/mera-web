/**
 * @file JournalPost.model.ts
 * @description GEO-optimized Scent Journal articles with Quick Answer blocks and FAQs for AI search engines.
 */

import mongoose, { Document, Schema } from 'mongoose';

export interface IJournalPost extends Document {
  title: string;
  slug: string;
  excerpt: string;
  quickAnswer: string;
  contentMarkdown: string;
  authorName: string;
  tags: string[];
  coverImage: string;
  faqs: Array<{ question: string; answer: string }>;
  isPublished: boolean;
  publishedAt: Date;
  createdAt: Date;
}

const JournalPostSchema = new Schema<IJournalPost>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    excerpt: { type: String, required: true },
    quickAnswer: { type: String, required: true },
    contentMarkdown: { type: String, required: true },
    authorName: { type: String, default: 'HOUSE OF MERA Editorial' },
    tags: { type: [String], default: [] },
    coverImage: { type: String, required: true },
    faqs: { type: [{ question: String, answer: String }], default: [] },
    isPublished: { type: Boolean, default: true, index: true },
    publishedAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

export const JournalPostModel = mongoose.model<IJournalPost>('JournalPost', JournalPostSchema);
