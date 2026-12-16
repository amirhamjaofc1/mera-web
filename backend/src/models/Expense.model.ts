/**
 * @file Expense.model.ts
 * @description Operational & overhead expenses (packaging, rent, salaries, utilities) for Net Profit calculation.
 */

import mongoose, { Document, Schema } from 'mongoose';

export interface IExpense extends Document {
  category: 'PACKAGING' | 'RENT' | 'SALARY' | 'UTILITIES' | 'MARKETING_CREATIVE' | 'MISC';
  description: string;
  amount: number; // BDT
  date: Date;
  recordedBy: string;
  createdAt: Date;
}

const ExpenseSchema = new Schema<IExpense>(
  {
    category: {
      type: String,
      enum: ['PACKAGING', 'RENT', 'SALARY', 'UTILITIES', 'MARKETING_CREATIVE', 'MISC'],
      required: true,
      index: true,
    },
    description: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0 },
    date: { type: Date, default: Date.now, index: true },
    recordedBy: { type: String, required: true },
  },
  { timestamps: true }
);

export const ExpenseModel = mongoose.model<IExpense>('Expense', ExpenseSchema);
