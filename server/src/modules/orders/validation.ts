import { z } from 'zod';

const selectedOptionInput = z.object({
  groupId: z.string().min(1),
  choiceId: z.string().min(1),
});

const orderItemInput = z.object({
  productId: z.string().min(1),
  quantity: z.coerce.number().int().min(1).max(100),
  selectedOptions: z.array(selectedOptionInput).default([]),
  specialInstructions: z.string().max(500).optional(),
});

export const createOrderSchema = z.object({
  customer: z.object({
    name: z.string().min(2, 'Full name is required').max(120),
    phone: z.string().min(8, 'Valid phone number is required').max(25),
    altPhone: z.string().max(25).optional(),
  }),
  fulfillmentMethod: z.enum(['delivery', 'pickup']),
  deliveryAddress: z
    .object({
      governorate: z.string().max(100).optional(),
      area: z.string().max(100).optional(),
      street: z.string().min(3, 'Full address is required').max(300),
      details: z.string().max(300).optional(),
    })
    .optional(),
  items: z.array(orderItemInput).min(1, 'Order must contain at least one item'),
  paymentMethod: z.enum(['cash', 'vodafone_cash', 'instapay']),
  paymentReference: z.string().max(120).optional(),
  offerCode: z.string().max(40).optional(),
  preferredDate: z.string().optional(),
  preferredTimeSlot: z.string().max(80).optional(),
  customerNotes: z.string().max(1000).optional(),
  // Admin manual WhatsApp order fields (ignored on public route)
  source: z.enum(['website', 'whatsapp']).optional(),
  discount: z.coerce.number().min(0).optional(),
  deliveryFee: z.coerce.number().min(0).optional(),
  packagingFee: z.coerce.number().min(0).optional(),
  internalNotes: z.string().max(1000).optional(),
});

export const createCustomCakeOrderSchema = z.object({
  customer: z.object({
    name: z.string().min(2, 'Full name is required').max(120),
    phone: z.string().min(8, 'Valid phone number is required').max(25),
    altPhone: z.string().max(25).optional(),
  }),
  fulfillmentMethod: z.enum(['delivery', 'pickup']),
  deliveryAddress: z
    .object({
      governorate: z.string().max(100).optional(),
      area: z.string().max(100).optional(),
      street: z.string().max(300).optional(),
      details: z.string().max(300).optional(),
    })
    .optional(),
  paymentMethod: z.enum(['cash', 'vodafone_cash', 'instapay']).default('cash'),
  preferredDate: z.string().optional(),
  customerNotes: z.string().max(1000).optional(),
  customCake: z.object({
    size: z.string().min(1, 'Cake size is required'),
    servings: z.string().min(1, 'Estimated servings is required'),
    occasion: z.string().min(1, 'Occasion is required'),
    filling: z.string().min(1, 'Filling is required'),
    designDescription: z.string().min(5, 'Please describe your desired design').max(2000),
    referenceImageUrl: z.string().optional(),
    referenceImagePublicId: z.string().optional(),
  }),
});

export const trackOrderSchema = z.object({
  orderNumber: z.string().min(5, 'Order number is required'),
  phone: z.string().min(8, 'Phone number is required'),
});

export const updateOrderStatusSchema = z.object({
  orderStatus: z.enum([
    'new',
    'confirmed',
    'preparing',
    'ready',
    'out_for_delivery',
    'delivered',
    'completed',
    'cancelled',
  ]),
  note: z.string().max(500).optional(),
  cancelledReason: z.string().max(500).optional(),
  customerUpdateMessage: z.string().max(1000).optional(),
});

export const updateOrderAdminSchema = z.object({
  deliveryFee: z.coerce.number().min(0).optional(),
  packagingFee: z.coerce.number().min(0).optional(),
  discount: z.coerce.number().min(0).optional(),
  confirmedExpectedAt: z.string().nullable().optional(),
  internalNotes: z.string().max(2000).optional(),
  customerUpdateMessage: z.string().max(1000).optional(),
  quotedPrice: z.coerce.number().min(0).optional(),
  quoteApproved: z.boolean().optional(),
});

export const recordDelaySchema = z.object({
  reason: z.string().min(3, 'Delay reason is required').max(500),
  newExpectedAt: z.string().min(1, 'New expected date/time is required'),
  customerMessage: z.string().min(3, 'Message for customer is required').max(1000),
});
