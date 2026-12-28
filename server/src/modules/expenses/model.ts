import mongoose, { Schema, type Document, type Types } from 'mongoose';

export type ExpenseCategory = 'packaging' | 'delivery' | 'electricity' | 'other';

export interface IExpense extends Document {
  title: string;
  category: ExpenseCategory;
  amount: number;
  date: Date;
  description?: string;
  receiptImage?: { url: string; publicId: string };
  orderRef?: Types.ObjectId;
  orderNumber?: string;
  createdBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const expenseSchema = new Schema<IExpense>(
  {
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['packaging', 'delivery', 'electricity', 'other'],
      required: true,
    },
    amount: { type: Number, required: true, min: 0.01 },
    date: { type: Date, required: true, default: Date.now },
    description: { type: String, default: '' },
    receiptImage: {
      url: { type: String },
      publicId: { type: String },
    },
    orderRef: { type: Schema.Types.ObjectId, ref: 'Order' },
    orderNumber: { type: String, trim: true, uppercase: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'Admin' },
  },
  { timestamps: true }
);

expenseSchema.index({ date: -1, category: 1 });

export const ExpenseModel = mongoose.model<IExpense>('Expense', expenseSchema);
