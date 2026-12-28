import { z } from 'zod';

export const createCategorySchema = z.object({
  slug: z.string().min(2).max(100).regex(/^[a-z0-9-]+$/).optional(),
  name: z.object({
    en: z.string().min(1, 'English name is required').max(120),
    ar: z.string().min(1, 'Arabic name is required').max(120),
  }),
  description: z
    .object({
      en: z.string().max(600).default(''),
      ar: z.string().max(600).default(''),
    })
    .optional(),
  displayOrder: z.coerce.number().int().min(0).default(0),
  isSeasonal: z.boolean().default(false),
  isActive: z.boolean().default(true),
  image: z
    .object({
      url: z.string(),
      publicId: z.string(),
    })
    .optional(),
});

export const updateCategorySchema = createCategorySchema.partial();
