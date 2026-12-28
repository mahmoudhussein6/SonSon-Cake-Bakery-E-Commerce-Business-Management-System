import { z } from 'zod';

export const createReviewSchema = z.object({
  customerName: z.string().min(2, 'Name is required').max(100),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().max(1000).default(''),
  productId: z.string().optional(),
});

export const updateReviewSchema = z.object({
  isApproved: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  comment: z.string().max(1000).optional(),
  rating: z.coerce.number().int().min(1).max(5).optional(),
});
