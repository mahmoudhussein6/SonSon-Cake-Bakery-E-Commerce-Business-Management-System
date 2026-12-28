export interface LocalizedText {
  en: string;
  ar: string;
}

export interface MediaAsset {
  url: string;
  publicId: string;
  alt?: string;
}

export interface Category {
  _id: string;
  slug: string;
  name: LocalizedText;
  description: LocalizedText;
  image?: MediaAsset;
  displayOrder: number;
  isSeasonal: boolean;
  isActive: boolean;
  productCount?: number;
}

export interface OptionChoice {
  id: string;
  name: LocalizedText;
  priceDelta: number;
  isActive: boolean;
  displayOrder: number;
  needsConfirmation?: boolean;
}

export interface OptionGroup {
  id: string;
  name: LocalizedText;
  type: 'single' | 'multiple';
  required: boolean;
  isActive: boolean;
  displayOrder: number;
  choices: OptionChoice[];
}

export interface Product {
  _id: string;
  slug: string;
  name: LocalizedText;
  shortDescription: LocalizedText;
  description: LocalizedText;
  category: Category | string;
  images: MediaAsset[];
  price: number;
  cost?: number;
  pricingType: 'fixed' | 'custom_quote';
  optionGroups: OptionGroup[];
  isAvailable: boolean;
  isFeatured: boolean;
  isBestSeller: boolean;
  isSeasonal: boolean;
  isActive: boolean;
  needsConfirmation: boolean;
  confirmationNote?: string;
  displayOrder: number;
  preparationNote?: LocalizedText;
}

export interface Offer {
  _id: string;
  title: LocalizedText;
  description: LocalizedText;
  code?: string;
  type: 'fixed_discount' | 'percentage_discount' | 'bundle' | 'seasonal';
  discountValue: number;
  maxDiscountAmount?: number;
  minOrderAmount: number;
  bundlePrice?: number;
  applicableProducts: Product[] | string[];
  applicableCategories: Category[] | string[];
  startDate: string;
  endDate: string;
  isActive: boolean;
  allowStacking: boolean;
  displayOrder: number;
}

export type OrderSource = 'website' | 'whatsapp';
export type FulfillmentMethod = 'delivery' | 'pickup';
export type PaymentMethod = 'cash' | 'vodafone_cash' | 'instapay';
export type PaymentStatus = 'unpaid' | 'pending_verification' | 'partially_paid' | 'paid' | 'refunded';
export type OrderStatus =
  | 'new'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'out_for_delivery'
  | 'delivered'
  | 'completed'
  | 'cancelled';

export interface SelectedOption {
  groupId: string;
  groupName: LocalizedText;
  choiceId: string;
  choiceName: LocalizedText;
  priceDelta: number;
}

export interface CartItem {
  cartKey: string;
  productId: string;
  slug: string;
  name: LocalizedText;
  image?: string;
  baseUnitPrice: number;
  selectedOptions: SelectedOption[];
  optionsTotal: number;
  unitPrice: number;
  quantity: number;
  specialInstructions?: string;
}

export interface OrderItemSnapshot {
  product?: string;
  nameSnapshot: LocalizedText;
  pricingType: 'fixed' | 'custom_quote';
  quantity: number;
  baseUnitPrice: number;
  optionsTotal: number;
  unitPrice: number;
  unitCostSnapshot?: number;
  itemTotal: number;
  selectedOptions: SelectedOption[];
  specialInstructions?: string;
  customCakeDetails?: {
    size: string;
    servings: string;
    occasion: string;
    filling: string;
    designDescription: string;
    referenceImageUrl?: string;
    quotedPrice?: number;
  };
}

export interface DelayEntry {
  reason: string;
  previousExpectedAt?: string;
  newExpectedAt: string;
  customerMessage: string;
  recordedAt: string;
}

export interface Order {
  _id: string;
  orderNumber: string;
  source: OrderSource;
  customerSnapshot: { name: string; phone: string; altPhone?: string };
  fulfillmentMethod: FulfillmentMethod;
  deliveryAddress?: { governorate?: string; area?: string; street: string; details?: string };
  items: OrderItemSnapshot[];
  isCustomQuoteRequest: boolean;
  quoteApproved: boolean;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  packagingFee: number;
  total: number;
  totalCostSnapshot?: number;
  amountPaid: number;
  refundedAmount: number;
  remainingBalance: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  preferredDate?: string;
  preferredTimeSlot?: string;
  confirmedExpectedAt?: string;
  delayHistory: DelayEntry[];
  statusHistory: Array<{ status: OrderStatus; note?: string; changedAt: string }>;
  customerNotes?: string;
  internalNotes?: string;
  customerUpdateMessage?: string;
  cancelledReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentRecord {
  _id: string;
  order: Order | string;
  orderNumber: string;
  amount: number;
  method: PaymentMethod;
  transactionReference?: string;
  senderPhoneOrAccount?: string;
  paymentDate: string;
  verificationStatus: 'pending_verification' | 'verified' | 'rejected' | 'refunded';
  verifiedBy?: { name: string; email: string };
  verifiedAt?: string;
  type: 'payment' | 'refund';
  notes?: string;
  createdAt: string;
}

export interface Customer {
  _id: string;
  name: string;
  phone: string;
  altPhone?: string;
  addresses: Array<{ label?: string; governorate?: string; area?: string; street: string; details?: string }>;
  totalOrders: number;
  totalSpent: number;
  lastOrderAt?: string;
  notes?: string;
  createdAt: string;
}

export interface Expense {
  _id: string;
  title: string;
  category: 'packaging' | 'delivery' | 'electricity' | 'other';
  amount: number;
  date: string;
  description?: string;
  receiptImage?: MediaAsset;
  orderNumber?: string;
  createdAt: string;
}

export interface StoreSettings {
  businessName: LocalizedText;
  description: LocalizedText;
  logoUrl?: string;
  characterUrl?: string;
  phone: string;
  whatsapp: string;
  facebookName: string;
  facebookUrl?: string;
  pickupLocation: LocalizedText;
  pickupInstructions: LocalizedText;
  defaultLanguage: 'ar' | 'en';
  currency: 'EGP';
  delivery: {
    enabled: boolean;
    pickupEnabled: boolean;
    feePolicy: 'manual' | 'fixed' | 'area';
    fixedFee: number;
    defaultPackagingFee: number;
    policyConfirmed: boolean;
    areas: Array<{ name: LocalizedText; fee: number; isActive: boolean }>;
  };
  payments: {
    cashEnabled: boolean;
    vodafoneCashEnabled: boolean;
    vodafoneCashNumber: string;
    vodafoneCashInstructions: LocalizedText;
    instapayEnabled: boolean;
    instapayHandle: string;
    instapayInstructions: LocalizedText;
  };
  orderAcceptance: {
    acceptingOrders: boolean;
    pausedMessage: LocalizedText;
  };
  customCake: {
    fillings: Array<{ id: string; name: LocalizedText; isActive: boolean }>;
    occasions: Array<{ id: string; name: LocalizedText; isActive: boolean }>;
    sizes: Array<{ size: string; servings: string; isActive: boolean; needsConfirmation: boolean }>;
  };
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'owner' | 'manager' | 'staff';
  permissions: string[];
  lastLoginAt?: string;
}

export interface Review {
  _id: string;
  customerName: string;
  rating: number;
  comment: string;
  product?: string;
  productName?: LocalizedText;
  isApproved: boolean;
  isFeatured: boolean;
  source: 'website' | 'seed';
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
    summary?: Record<string, unknown>;
  };
}
