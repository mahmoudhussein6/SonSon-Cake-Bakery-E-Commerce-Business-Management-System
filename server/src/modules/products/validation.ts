import { z } from 'zod';

const optionChoiceSchema = z.object({
  id: z.string().min(1),
  name: z.object({
    en: z.string().min(1),
    ar: z.string().min(1),
  }),
  priceDelta: z.coerce.number().min(0).default(0),
  isActive: z.boolean().default(true),
  displayOrder: z.coerce.number().int().min(0).default(0),
  needsConfirmation: z.boolean().optional(),
});

const optionGroupSchema = z.object({
  id: z.string().min(1),
  name: z.object({
    en: z.string().min(1),
    ar: z.string().min(1),
  }),
  type: z.enum(['single', 'multiple']).default('single'),
  required: z.boolean().default(false),
  isActive: z.boolean().default(true),
  displayOrder: z.coerce.number().int().min(0).default(0),
  choices: z.array(optionChoiceSchema).default([]),
});

export const createProductSchema = z.object({
  slug: z.string().min(2).max(160).optional(),
  name: z.object({
    en: z.string().min(1, 'English name is required').max(160),
    ar: z.string().min(1, 'Arabic name is required').max(160),
  }),
  shortDescription: z
    .object({ en: z.string().default(''), ar: z.string().default('') })
    .optional(),
  description: z
    .object({ en: z.string().default(''), ar: z.string().default('') })
    .optional(),
  category: z.string().min(1, 'Category is required'),
  images: z
    .array(
      z.object({
        url: z.string(),
        publicId: z.string(),
        alt: z.string().optional(),
      })
    )
    .default([]),
  price: z.coerce.number().min(0).default(0),
  cost: z.coerce.number().min(0).default(0),
  pricingType: z.enum(['fixed', 'custom_quote']).default('fixed'),
  optionGroups: z.array(optionGroupSchema).default([]),
  isAvailable: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  isBestSeller: z.boolean().default(false),
  isSeasonal: z.boolean().default(false),
  isActive: z.boolean().default(true),
  needsConfirmation: z.boolean().default(false),
  confirmationNote: z.string().optional(),
  displayOrder: z.coerce.number().int().min(0).default(0),
  preparationNote: z
    .object({ en: z.string().default(''), ar: z.string().default('') })
    .optional(),
});

export const updateProductSchema = createProductSchema.partial();
