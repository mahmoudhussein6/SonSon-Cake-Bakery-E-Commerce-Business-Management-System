import crypto from 'node:crypto';
import { AppError } from './AppError.js';

const IDEMPOTENCY_KEY_REGEX = /^[A-Za-z0-9_-]{16,128}$/;

export const validateIdempotencyKey = (rawKey?: string | string[]): string => {
  const key = Array.isArray(rawKey) ? rawKey[0] : rawKey;
  if (!key || typeof key !== 'string' || !key.trim()) {
    throw new AppError('Idempotency-Key header is required for checkout requests', 400);
  }
  const trimmed = key.trim();
  if (!IDEMPOTENCY_KEY_REGEX.test(trimmed)) {
    throw new AppError(
      'Invalid Idempotency-Key format. Must be 16-128 characters using letters, numbers, hyphens, or underscores.',
      400
    );
  }
  return trimmed;
};

/**
 * Deterministic JSON serialization (sorted object keys, omits undefined).
 */
const canonicalize = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    return value.map(canonicalize);
  }
  if (value !== null && typeof value === 'object') {
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      const v = (value as Record<string, unknown>)[key];
      if (v !== undefined) {
        sorted[key] = canonicalize(v);
      }
    }
    return sorted;
  }
  return value;
};

/**
 * Generates a SHA-256 hash of the relevant checkout request data
 * so reusing the same Idempotency-Key with modified data returns 409 Conflict.
 */
export const computeCheckoutRequestHash = (input: {
  customer: { name: string; phone: string; altPhone?: string };
  fulfillmentMethod: string;
  deliveryAddress?: { governorate?: string; area?: string; street?: string; details?: string };
  items: Array<{
    productId: string;
    quantity: number;
    selectedOptions?: Array<{ groupId: string; choiceId: string }>;
    specialInstructions?: string;
  }>;
  paymentMethod: string;
  paymentReference?: string;
  offerCode?: string;
  preferredDate?: string;
  preferredTimeSlot?: string;
  customerNotes?: string;
}): string => {
  const normalized = {
    customer: {
      name: input.customer.name.trim(),
      phone: input.customer.phone.replace(/\s+/g, '').trim(),
      altPhone: input.customer.altPhone ? input.customer.altPhone.replace(/\s+/g, '').trim() : '',
    },
    fulfillmentMethod: input.fulfillmentMethod,
    deliveryAddress:
      input.fulfillmentMethod === 'delivery' && input.deliveryAddress
        ? {
            governorate: (input.deliveryAddress.governorate || '').trim(),
            area: (input.deliveryAddress.area || '').trim(),
            street: (input.deliveryAddress.street || '').trim(),
            details: (input.deliveryAddress.details || '').trim(),
          }
        : null,
    items: input.items.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
      selectedOptions: [...(item.selectedOptions || [])]
        .map((o) => ({ groupId: o.groupId, choiceId: o.choiceId }))
        .sort((a, b) => `${a.groupId}:${a.choiceId}`.localeCompare(`${b.groupId}:${b.choiceId}`)),
      specialInstructions: (item.specialInstructions || '').trim(),
    })),
    paymentMethod: input.paymentMethod,
    paymentReference: (input.paymentReference || '').trim(),
    offerCode: (input.offerCode || '').trim().toUpperCase(),
    preferredDate: (input.preferredDate || '').trim(),
    preferredTimeSlot: (input.preferredTimeSlot || '').trim(),
    customerNotes: (input.customerNotes || '').trim(),
  };

  return crypto
    .createHash('sha256')
    .update(JSON.stringify(canonicalize(normalized)))
    .digest('hex');
};
