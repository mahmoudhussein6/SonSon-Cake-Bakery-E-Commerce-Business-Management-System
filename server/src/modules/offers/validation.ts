import { z } from 'zod';

export const createOfferSchema = z.object({
  title: z.object({ en: z.string().min(1), ar: z.string().min(1) }),
  description: z.object({ en: z.string().default(''), ar: z.string().default('') }).optional(),
  code: z.string().trim().uppercase().max(40).optional(),
  type: z.enum(['fixed_discount', 'percentage_discount', 'bundle', 'seasonal']),
  discountValue: z.coerce.number().min(0).default(0),
  maxDiscountAmount: z.coerce.number().min(0).optional(),
  minOrderAmount: z.coerce.number().min(0).default(0),
  bundlePrice: z.coerce.number().min(0).optional(),
  applicableProducts: z.array(z.string()).default([]),
  applicableCategories: z.array(z.string()).default([]),
  startDate: z.string().min(1),
  endDate: z.string().min(1),
  isActive: z.boolean().default(true),
  allowStacking: z.boolean().default(false),
  displayOrder: z.coerce.number().int().min(0).default(0),
});

export const updateOfferSchema = createOfferSchema.partial();
