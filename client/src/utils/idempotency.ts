const PENDING_KEY_STORAGE = 'sonson_checkout_idempotency_v1';
const LAST_ORDER_STORAGE = 'sonson_last_confirmed_order_v1';

export interface ConfirmedOrderSummary {
  orderId: string;
  orderNumber: string;
  total: number;
  orderStatus?: string;
  paymentStatus?: string;
  isCustomQuoteRequest?: boolean;
}

interface PendingIdempotencyState {
  key: string;
  fingerprint: string;
  confirmedOrder?: ConfirmedOrderSummary;
}

export const generateIdempotencyKey = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
};

const canonicalize = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(canonicalize);
  if (value !== null && typeof value === 'object') {
    const sorted: Record<string, unknown> = {};
    for (const k of Object.keys(value as Record<string, unknown>).sort()) {
      const v = (value as Record<string, unknown>)[k];
      if (v !== undefined) sorted[k] = canonicalize(v);
    }
    return sorted;
  }
  return value;
};

export const createCheckoutFingerprint = (payload: unknown): string => {
  return JSON.stringify(canonicalize(payload));
};

export const readPendingCheckout = (): PendingIdempotencyState | null => {
  try {
    const raw = sessionStorage.getItem(PENDING_KEY_STORAGE);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PendingIdempotencyState;
    if (!parsed?.key || !parsed?.fingerprint) return null;
    return parsed;
  } catch {
    return null;
  }
};

export const getOrCreateCheckoutIdempotency = (
  fingerprint: string
): { key: string; confirmedOrder?: ConfirmedOrderSummary } => {
  const existing = readPendingCheckout();
  if (existing && existing.fingerprint === fingerprint) {
    return { key: existing.key, confirmedOrder: existing.confirmedOrder };
  }

  const next: PendingIdempotencyState = {
    key: generateIdempotencyKey(),
    fingerprint,
  };
  try {
    sessionStorage.setItem(PENDING_KEY_STORAGE, JSON.stringify(next));
  } catch {
    // sessionStorage unavailable; still return a valid per-attempt key
  }
  return { key: next.key };
};

export const markPendingCheckoutConfirmed = (
  fingerprint: string,
  order: ConfirmedOrderSummary
): void => {
  try {
    const existing = readPendingCheckout();
    if (existing && existing.fingerprint === fingerprint) {
      sessionStorage.setItem(
        PENDING_KEY_STORAGE,
        JSON.stringify({ ...existing, confirmedOrder: order })
      );
    }
    sessionStorage.setItem(LAST_ORDER_STORAGE, JSON.stringify(order));
  } catch {
    // ignore storage quota errors
  }
};

export const clearPendingCheckout = (): void => {
  try {
    sessionStorage.removeItem(PENDING_KEY_STORAGE);
  } catch {
    // ignore
  }
};

export const readLastConfirmedOrder = (orderNumber?: string): ConfirmedOrderSummary | null => {
  try {
    const raw = sessionStorage.getItem(LAST_ORDER_STORAGE);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ConfirmedOrderSummary;
    if (!parsed?.orderNumber) return null;
    if (orderNumber && parsed.orderNumber.toUpperCase() !== orderNumber.toUpperCase()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
};
