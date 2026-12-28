import { z } from 'zod';

export const createPaymentSchema = z.object({
  orderId: z.string().min(1, 'Order ID is required'),
  amount: z.coerce.number().positive('Amount must be greater than 0'),
  method: z.enum(['cash', 'vodafone_cash', 'instapay']),
  transactionReference: z.string().max(120).optional(),
  senderPhoneOrAccount: z.string().max(120).optional(),
  paymentDate: z.string().optional(),
  type: z.enum(['payment', 'refund']).default('payment'),
  verificationStatus: z.enum(['pending_verification', 'verified', 'rejected', 'refunded']).optional(),
  notes: z.string().max(500).optional(),
});

export const verifyPaymentSchema = z.object({
  verificationStatus: z.enum(['verified', 'rejected', 'refunded']),
  notes: z.string().max(500).optional(),
});
