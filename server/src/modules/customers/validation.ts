import { z } from 'zod';

export const updateCustomerSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  altPhone: z.string().max(30).optional(),
  notes: z.string().max(1000).optional(),
});
