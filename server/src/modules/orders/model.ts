import mongoose, { Schema, type Document, type Types } from 'mongoose';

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

export interface ISelectedOptionSnapshot {
  groupId: string;
  groupName: { en: string; ar: string };
  choiceId: string;
  choiceName: { en: string; ar: string };
  priceDelta: number;
}

export interface IOrderItemSnapshot {
  product?: Types.ObjectId;
  nameSnapshot: { en: string; ar: string };
  categorySnapshot?: { id?: Types.ObjectId; en?: string; ar?: string };
  pricingType: 'fixed' | 'custom_quote';
  quantity: number;
  baseUnitPrice: number;
  optionsTotal: number;
  unitPrice: number;
  unitCostSnapshot: number;
  itemTotal: number;
  itemCostTotal: number;
  selectedOptions: ISelectedOptionSnapshot[];
  specialInstructions?: string;
  customCakeDetails?: {
    size: string;
    servings: string;
    occasion: string;
    filling: string;
    designDescription: string;
    referenceImageUrl?: string;
    referenceImagePublicId?: string;
    quotedPrice?: number;
  };
}

export interface IDelayEntry {
  reason: string;
  previousExpectedAt?: Date;
  newExpectedAt: Date;
  customerMessage: string;
  recordedBy?: Types.ObjectId;
  recordedAt: Date;
}

export interface IStatusHistoryEntry {
  status: OrderStatus;
  note?: string;
  changedBy?: Types.ObjectId;
  changedAt: Date;
}

export interface IOrder extends Document {
  orderNumber: string;
  source: OrderSource;
  customer: Types.ObjectId;
  customerSnapshot: {
    name: string;
    phone: string;
    altPhone?: string;
  };
  fulfillmentMethod: FulfillmentMethod;
  deliveryAddress?: {
    governorate?: string;
    area?: string;
    street: string;
    details?: string;
  };
  items: IOrderItemSnapshot[];
  isCustomQuoteRequest: boolean;
  quoteApproved: boolean;
  subtotal: number;
  discount: number;
  appliedOffer?: {
    offerId: Types.ObjectId;
    title: { en: string; ar: string };
    discountAmount: number;
  };
  deliveryFee: number;
  packagingFee: number;
  total: number;
  totalCostSnapshot: number;
  amountPaid: number;
  refundedAmount: number;
  remainingBalance: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  preferredDate?: Date;
  preferredTimeSlot?: string;
  confirmedExpectedAt?: Date;
  delayHistory: IDelayEntry[];
  statusHistory: IStatusHistoryEntry[];
  customerNotes?: string;
  internalNotes?: string;
  customerUpdateMessage?: string;
  cancelledReason?: string;
  completedAt?: Date;
  idempotencyKey?: string;
  requestHash?: string;
  idempotencyCreatedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const orderItemSchema = new Schema<IOrderItemSnapshot>(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product' },
    nameSnapshot: {
      en: { type: String, required: true },
      ar: { type: String, required: true },
    },
    categorySnapshot: {
      id: { type: Schema.Types.ObjectId, ref: 'Category' },
      en: { type: String },
      ar: { type: String },
    },
    pricingType: { type: String, enum: ['fixed', 'custom_quote'], default: 'fixed' },
    quantity: { type: Number, required: true, min: 1 },
    baseUnitPrice: { type: Number, required: true, min: 0 },
    optionsTotal: { type: Number, default: 0, min: 0 },
    unitPrice: { type: Number, required: true, min: 0 },
    unitCostSnapshot: { type: Number, default: 0, min: 0 },
    itemTotal: { type: Number, required: true, min: 0 },
    itemCostTotal: { type: Number, default: 0, min: 0 },
    selectedOptions: {
      type: [
        {
          groupId: { type: String, required: true },
          groupName: {
            en: { type: String, required: true },
            ar: { type: String, required: true },
          },
          choiceId: { type: String, required: true },
          choiceName: {
            en: { type: String, required: true },
            ar: { type: String, required: true },
          },
          priceDelta: { type: Number, default: 0 },
        },
      ],
      default: [],
    },
    specialInstructions: { type: String },
    customCakeDetails: {
      size: { type: String },
      servings: { type: String },
      occasion: { type: String },
      filling: { type: String },
      designDescription: { type: String },
      referenceImageUrl: { type: String },
      referenceImagePublicId: { type: String },
      quotedPrice: { type: Number },
    },
  },
  { _id: false }
);

const orderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true, uppercase: true, trim: true },
    source: { type: String, enum: ['website', 'whatsapp'], default: 'website' },
    customer: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
    customerSnapshot: {
      name: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
      altPhone: { type: String, trim: true },
    },
    fulfillmentMethod: { type: String, enum: ['delivery', 'pickup'], required: true },
    deliveryAddress: {
      governorate: { type: String, trim: true },
      area: { type: String, trim: true },
      street: { type: String, trim: true },
      details: { type: String, trim: true },
    },
    items: { type: [orderItemSchema], required: true },
    isCustomQuoteRequest: { type: Boolean, default: false },
    quoteApproved: { type: Boolean, default: false },
    subtotal: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    appliedOffer: {
      offerId: { type: Schema.Types.ObjectId, ref: 'Offer' },
      title: {
        en: { type: String },
        ar: { type: String },
      },
      discountAmount: { type: Number },
    },
    deliveryFee: { type: Number, default: 0, min: 0 },
    packagingFee: { type: Number, default: 0, min: 0 },
    total: { type: Number, required: true, min: 0 },
    totalCostSnapshot: { type: Number, default: 0, min: 0 },
    amountPaid: { type: Number, default: 0, min: 0 },
    refundedAmount: { type: Number, default: 0, min: 0 },
    remainingBalance: { type: Number, default: 0, min: 0 },
    paymentMethod: { type: String, enum: ['cash', 'vodafone_cash', 'instapay'], required: true },
    paymentStatus: {
      type: String,
      enum: ['unpaid', 'pending_verification', 'partially_paid', 'paid', 'refunded'],
      default: 'unpaid',
    },
    orderStatus: {
      type: String,
      enum: ['new', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'completed', 'cancelled'],
      default: 'new',
    },
    preferredDate: { type: Date },
    preferredTimeSlot: { type: String },
    confirmedExpectedAt: { type: Date },
    delayHistory: {
      type: [
        {
          reason: { type: String, required: true },
          previousExpectedAt: { type: Date },
          newExpectedAt: { type: Date, required: true },
          customerMessage: { type: String, required: true },
          recordedBy: { type: Schema.Types.ObjectId, ref: 'Admin' },
          recordedAt: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
    statusHistory: {
      type: [
        {
          status: { type: String, required: true },
          note: { type: String },
          changedBy: { type: Schema.Types.ObjectId, ref: 'Admin' },
          changedAt: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
    customerNotes: { type: String, default: '' },
    internalNotes: { type: String, default: '' },
    customerUpdateMessage: { type: String, default: '' },
    cancelledReason: { type: String },
    completedAt: { type: Date },
    idempotencyKey: { type: String, trim: true },
    requestHash: { type: String, trim: true },
    idempotencyCreatedAt: { type: Date },
  },
  { timestamps: true }
);

// Partial unique index: enforces uniqueness when idempotencyKey is a string,
// while remaining 100% compatible with existing orders that have no idempotencyKey.
// Intentionally NOT a TTL index so original orders are never auto-deleted.
orderSchema.index(
  { idempotencyKey: 1 },
  {
    unique: true,
    partialFilterExpression: { idempotencyKey: { $type: 'string' } },
  }
);
orderSchema.index({ orderStatus: 1, createdAt: -1 });
orderSchema.index({ paymentStatus: 1 });
orderSchema.index({ 'customerSnapshot.phone': 1, orderNumber: 1 });
orderSchema.index({ source: 1, createdAt: -1 });
orderSchema.index({ createdAt: -1 });

export const OrderModel = mongoose.model<IOrder>('Order', orderSchema);

// Counter model for atomic concurrent-safe order numbers (SON-YYYYMMDD-001)
interface ICounter extends Document {
  key: string;
  seq: number;
}

const counterSchema = new Schema<ICounter>({
  key: { type: String, required: true, unique: true },
  seq: { type: Number, default: 0 },
});

export const CounterModel = mongoose.model<ICounter>('Counter', counterSchema);
