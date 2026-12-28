import { z } from 'zod';

export const createExpenseSchema = z.object({
  title: z.string().min(2, 'Expense title is required').max(160),
  category: z.enum(['packaging', 'delivery', 'electricity', 'other']),
  amount: z.coerce.number().positive('Amount must be greater than 0'),
  date: z.string().optional(),
  description: z.string().max(1000).optional(),
  orderNumber: z.string().max(40).optional(),
  receiptImage: z
    .object({
      url: z.string(),
      publicId: z.string(),
    })
    .optional(),
});

export const updateExpenseSchema = createExpenseSchema.partial();
