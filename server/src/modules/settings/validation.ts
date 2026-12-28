import { z } from 'zod';

const bilingualText = z.object({ en: z.string(), ar: z.string() });

export const updateSettingsSchema = z.object({
  businessName: bilingualText.optional(),
  description: bilingualText.optional(),
  logoUrl: z.string().optional(),
  characterUrl: z.string().optional(),
  phone: z.string().optional(),
  whatsapp: z.string().optional(),
  facebookName: z.string().optional(),
  facebookUrl: z.string().optional(),
  pickupLocation: bilingualText.optional(),
  pickupInstructions: bilingualText.optional(),
  defaultLanguage: z.enum(['ar', 'en']).optional(),
  delivery: z
    .object({
      enabled: z.boolean().optional(),
      pickupEnabled: z.boolean().optional(),
      feePolicy: z.enum(['manual', 'fixed', 'area']).optional(),
      fixedFee: z.coerce.number().min(0).optional(),
      defaultPackagingFee: z.coerce.number().min(0).optional(),
      policyConfirmed: z.boolean().optional(),
      areas: z
        .array(
          z.object({
            name: bilingualText,
            fee: z.coerce.number().min(0),
            isActive: z.boolean().default(true),
          })
        )
        .optional(),
    })
    .optional(),
  payments: z
    .object({
      cashEnabled: z.boolean().optional(),
      vodafoneCashEnabled: z.boolean().optional(),
      vodafoneCashNumber: z.string().optional(),
      vodafoneCashInstructions: bilingualText.optional(),
      instapayEnabled: z.boolean().optional(),
      instapayHandle: z.string().optional(),
      instapayInstructions: bilingualText.optional(),
    })
    .optional(),
  orderAcceptance: z
    .object({
      acceptingOrders: z.boolean().optional(),
      pausedMessage: bilingualText.optional(),
    })
    .optional(),
  customCake: z
    .object({
      fillings: z.array(z.object({ id: z.string(), name: bilingualText, isActive: z.boolean() })).optional(),
      occasions: z.array(z.object({ id: z.string(), name: bilingualText, isActive: z.boolean() })).optional(),
      sizes: z
        .array(
          z.object({
            size: z.string(),
            servings: z.string(),
            isActive: z.boolean(),
            needsConfirmation: z.boolean().default(true),
          })
        )
        .optional(),
    })
    .optional(),
});
