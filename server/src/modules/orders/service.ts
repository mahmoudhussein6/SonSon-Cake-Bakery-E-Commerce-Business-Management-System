import type { HydratedDocument, Types } from 'mongoose';
import { AppError } from '../../utils/AppError.js';
import { generateOrderNumber } from '../../utils/orderNumber.js';
import { normalizePhone, upsertCustomerFromOrder } from '../customers/service.js';
import { validateOfferDiscount } from '../offers/service.js';
import { PaymentModel } from '../payments/model.js';
import { ProductModel } from '../products/model.js';
import { getSettings } from '../settings/service.js';
import { OrderModel, type IOrder, type IOrderItemSnapshot, type OrderSource } from './model.js';

export const recalculateOrderPaymentTotals = async (orderId: string) => {
  const order = await OrderModel.findById(orderId);
  if (!order) throw new AppError('Order not found', 404);

  const payments = await PaymentModel.find({ order: order._id });

  const verifiedPaid = payments
    .filter((p) => p.type === 'payment' && p.verificationStatus === 'verified')
    .reduce((sum, p) => sum + p.amount, 0);

  const refunded = payments
    .filter((p) => p.type === 'refund' && (p.verificationStatus === 'verified' || p.verificationStatus === 'refunded'))
    .reduce((sum, p) => sum + p.amount, 0);

  const hasPendingVerification = payments.some(
    (p) => p.type === 'payment' && p.verificationStatus === 'pending_verification'
  );

  const netPaid = Math.max(0, Math.round((verifiedPaid - refunded) * 100) / 100);
  const remaining = Math.max(0, Math.round((order.total - netPaid) * 100) / 100);

  order.amountPaid = netPaid;
  order.refundedAmount = Math.round(refunded * 100) / 100;
  order.remainingBalance = remaining;

  if (refunded > 0 && netPaid === 0 && verifiedPaid > 0) {
    order.paymentStatus = 'refunded';
  } else if (order.total > 0 && netPaid >= order.total) {
    order.paymentStatus = 'paid';
  } else if (netPaid > 0) {
    order.paymentStatus = 'partially_paid';
  } else if (hasPendingVerification) {
    order.paymentStatus = 'pending_verification';
  } else {
    order.paymentStatus = 'unpaid';
  }

  await order.save();
  return order;
};

interface CreateOrderInput {
  customer: { name: string; phone: string; altPhone?: string };
  fulfillmentMethod: 'delivery' | 'pickup';
  deliveryAddress?: { governorate?: string; area?: string; street: string; details?: string };
  items: Array<{
    productId: string;
    quantity: number;
    selectedOptions: Array<{ groupId: string; choiceId: string }>;
    specialInstructions?: string;
  }>;
  paymentMethod: 'cash' | 'vodafone_cash' | 'instapay';
  paymentReference?: string;
  offerCode?: string;
  preferredDate?: string;
  preferredTimeSlot?: string;
  customerNotes?: string;
  source?: OrderSource;
  discount?: number;
  deliveryFee?: number;
  packagingFee?: number;
  internalNotes?: string;
}

export interface IdempotencyContext {
  key: string;
  requestHash: string;
}

export interface CreateOrderResult {
  order: HydratedDocument<IOrder>;
  isDuplicate: boolean;
}

const isDuplicateIdempotencyError = (err: unknown): boolean => {
  if (typeof err !== 'object' || err === null) return false;
  const mongoErr = err as { code?: number; keyPattern?: Record<string, unknown>; keyValue?: Record<string, unknown> };
  if (mongoErr.code !== 11000) return false;
  return Boolean(mongoErr.keyPattern?.idempotencyKey || mongoErr.keyValue?.idempotencyKey);
};

const resolveExistingIdempotentOrder = async (
  idempotency: IdempotencyContext
): Promise<CreateOrderResult | null> => {
  const existing = await OrderModel.findOne({ idempotencyKey: idempotency.key });
  if (!existing) return null;

  if (existing.requestHash && existing.requestHash !== idempotency.requestHash) {
    throw new AppError(
      'This Idempotency-Key was already used with different checkout data. Please start a new order.',
      409
    );
  }

  return { order: existing, isDuplicate: true };
};

export const createOrder = async (
  input: CreateOrderInput,
  isAdminManual = false,
  idempotency?: IdempotencyContext
): Promise<CreateOrderResult> => {
  // Fast-path idempotency check before doing any writes or customer upserts
  if (idempotency) {
    const resolved = await resolveExistingIdempotentOrder(idempotency);
    if (resolved) return resolved;
  }

  const settings = await getSettings();

  if (!isAdminManual && !settings.orderAcceptance.acceptingOrders) {
    throw new AppError(
      settings.orderAcceptance.pausedMessage.en || 'New orders are temporarily paused.',
      503
    );
  }

  if (input.fulfillmentMethod === 'delivery' && !input.deliveryAddress?.street?.trim()) {
    throw new AppError('Delivery address is required for delivery orders', 400);
  }

  // Server-side validation & pricing calculation (never trust frontend prices)
  const itemSnapshots: IOrderItemSnapshot[] = [];
  const productIds: string[] = [];
  const categoryIds: string[] = [];
  let subtotal = 0;
  let totalCostSnapshot = 0;

  for (const reqItem of input.items) {
    const product = await ProductModel.findById(reqItem.productId).populate('category', 'name');
    if (!product || !product.isActive) {
      throw new AppError(`Product is unavailable or not found`, 400);
    }
    if (!isAdminManual && !product.isAvailable) {
      throw new AppError(`Product "${product.name.en}" is currently out of stock`, 400);
    }
    if (product.pricingType === 'custom_quote') {
      throw new AppError(`"${product.name.en}" requires a custom cake quotation request`, 400);
    }

    const selectedOptionsSnapshot: IOrderItemSnapshot['selectedOptions'] = [];
    let optionsTotal = 0;

    for (const group of product.optionGroups) {
      if (!group.isActive) continue;
      const picks = reqItem.selectedOptions.filter((opt) => opt.groupId === group.id);

      if (group.required && picks.length === 0) {
        throw new AppError(`Option "${group.name.en}" is required for "${product.name.en}"`, 400);
      }
      if (group.type === 'single' && picks.length > 1) {
        throw new AppError(`Only one choice allowed for "${group.name.en}"`, 400);
      }

      for (const pick of picks) {
        const choice = group.choices.find((c) => c.id === pick.choiceId && c.isActive);
        if (!choice) {
          throw new AppError(`Selected option choice is invalid or inactive for "${product.name.en}"`, 400);
        }
        optionsTotal += choice.priceDelta;
        selectedOptionsSnapshot.push({
          groupId: group.id,
          groupName: group.name,
          choiceId: choice.id,
          choiceName: choice.name,
          priceDelta: choice.priceDelta,
        });
      }
    }

    const unitPrice = product.price + optionsTotal;
    const itemTotal = unitPrice * reqItem.quantity;
    const itemCostTotal = (product.cost || 0) * reqItem.quantity;

    subtotal += itemTotal;
    totalCostSnapshot += itemCostTotal;
    productIds.push(product._id.toString());
    const cat = product.category as unknown as { _id: unknown; name?: { en: string; ar: string } };
    if (cat?._id) categoryIds.push(String(cat._id));

    itemSnapshots.push({
      product: product._id,
      nameSnapshot: product.name,
      categorySnapshot: cat?._id
        ? { id: cat._id as IOrderItemSnapshot['categorySnapshot'] extends { id?: infer T } ? T : never, en: cat.name?.en, ar: cat.name?.ar }
        : undefined,
      pricingType: 'fixed',
      quantity: reqItem.quantity,
      baseUnitPrice: product.price,
      optionsTotal,
      unitPrice,
      unitCostSnapshot: product.cost || 0,
      itemTotal,
      itemCostTotal,
      selectedOptions: selectedOptionsSnapshot,
      specialInstructions: reqItem.specialInstructions,
    });
  }

  let discount = 0;
  let appliedOffer: { offerId: Types.ObjectId; title: { en: string; ar: string }; discountAmount: number } | undefined;

  if (input.offerCode?.trim()) {
    const validated = await validateOfferDiscount(input.offerCode, subtotal, productIds, categoryIds);
    discount = validated.discountAmount;
    appliedOffer = {
      offerId: validated.offer._id as Types.ObjectId,
      title: validated.offer.title,
      discountAmount: validated.discountAmount,
    };
  } else if (isAdminManual && input.discount) {
    discount = Math.min(subtotal, input.discount);
  }

  // Delivery & packaging fees
  let deliveryFee = 0;
  if (input.fulfillmentMethod === 'delivery') {
    if (isAdminManual && input.deliveryFee !== undefined) {
      deliveryFee = input.deliveryFee;
    } else if (settings.delivery.feePolicy === 'fixed') {
      deliveryFee = settings.delivery.fixedFee || 0;
    } else if (settings.delivery.feePolicy === 'area' && input.deliveryAddress?.area) {
      const area = settings.delivery.areas.find(
        (a) =>
          a.isActive &&
          (a.name.en.toLowerCase() === input.deliveryAddress!.area!.toLowerCase() ||
            a.name.ar === input.deliveryAddress!.area)
      );
      deliveryFee = area?.fee ?? 0;
    }
  }

  const packagingFee =
    isAdminManual && input.packagingFee !== undefined
      ? input.packagingFee
      : settings.delivery.defaultPackagingFee || 0;

  const total = Math.max(0, Math.round((subtotal - discount + deliveryFee + packagingFee) * 100) / 100);

  const customer = await upsertCustomerFromOrder({
    name: input.customer.name,
    phone: input.customer.phone,
    altPhone: input.customer.altPhone,
    address: input.fulfillmentMethod === 'delivery' ? input.deliveryAddress : undefined,
    orderTotal: total,
    countAsSpend: false,
  });

  const orderNumber = await generateOrderNumber();
  const isElectronic = input.paymentMethod !== 'cash';
  const initialPaymentStatus = isElectronic && input.paymentReference?.trim() ? 'pending_verification' : 'unpaid';

  let order;
  try {
    order = await OrderModel.create({
      orderNumber,
      source: isAdminManual ? input.source || 'whatsapp' : 'website',
      customer: customer._id,
      customerSnapshot: {
        name: input.customer.name.trim(),
        phone: normalizePhone(input.customer.phone),
        altPhone: input.customer.altPhone ? normalizePhone(input.customer.altPhone) : undefined,
      },
      fulfillmentMethod: input.fulfillmentMethod,
      deliveryAddress: input.fulfillmentMethod === 'delivery' ? input.deliveryAddress : undefined,
      items: itemSnapshots,
      isCustomQuoteRequest: false,
      quoteApproved: true,
      subtotal,
      discount,
      appliedOffer,
      deliveryFee,
      packagingFee,
      total,
      totalCostSnapshot,
      amountPaid: 0,
      refundedAmount: 0,
      remainingBalance: total,
      paymentMethod: input.paymentMethod,
      paymentStatus: initialPaymentStatus,
      orderStatus: 'new',
      preferredDate: input.preferredDate ? new Date(input.preferredDate) : undefined,
      preferredTimeSlot: input.preferredTimeSlot,
      customerNotes: input.customerNotes || '',
      internalNotes: isAdminManual ? input.internalNotes || '' : '',
      statusHistory: [{ status: 'new', note: isAdminManual ? 'Created manually (WhatsApp)' : 'Order received from website', changedAt: new Date() }],
      ...(idempotency
        ? {
            idempotencyKey: idempotency.key,
            requestHash: idempotency.requestHash,
            idempotencyCreatedAt: new Date(),
          }
        : {}),
    });
  } catch (err) {
    // Race-condition safety: if a simultaneous request won the unique index insert,
    // retrieve and return that original order (or 409 if the request payload differs).
    if (idempotency && isDuplicateIdempotencyError(err)) {
      const resolved = await resolveExistingIdempotentOrder(idempotency);
      if (resolved) return resolved;
    }
    throw err;
  }

  // Never mark electronic payments as paid automatically — log as pending_verification.
  // Executed strictly AFTER OrderModel.create() succeeds for the winning request only.
  if (isElectronic && input.paymentReference?.trim()) {
    const existingPayment = await PaymentModel.findOne({
      order: order._id,
      transactionReference: input.paymentReference.trim(),
      type: 'payment',
    });
    if (!existingPayment) {
      await PaymentModel.create({
        order: order._id,
        orderNumber: order.orderNumber,
        amount: total,
        method: input.paymentMethod,
        transactionReference: input.paymentReference.trim(),
        paymentDate: new Date(),
        verificationStatus: 'pending_verification',
        type: 'payment',
        notes: 'Submitted by customer during checkout — awaiting manual verification',
      });
    }
  }

  return { order, isDuplicate: false };
};

export const createCustomCakeOrder = async (input: {
  customer: { name: string; phone: string; altPhone?: string };
  fulfillmentMethod: 'delivery' | 'pickup';
  deliveryAddress?: { governorate?: string; area?: string; street?: string; details?: string };
  paymentMethod: 'cash' | 'vodafone_cash' | 'instapay';
  preferredDate?: string;
  customerNotes?: string;
  customCake: {
    size: string;
    servings: string;
    occasion: string;
    filling: string;
    designDescription: string;
    referenceImageUrl?: string;
    referenceImagePublicId?: string;
  };
}) => {
  const settings = await getSettings();
  if (!settings.orderAcceptance.acceptingOrders) {
    throw new AppError(settings.orderAcceptance.pausedMessage.en, 503);
  }

  const customer = await upsertCustomerFromOrder({
    name: input.customer.name,
    phone: input.customer.phone,
    altPhone: input.customer.altPhone,
    address:
      input.fulfillmentMethod === 'delivery' && input.deliveryAddress?.street
        ? {
            governorate: input.deliveryAddress.governorate,
            area: input.deliveryAddress.area,
            street: input.deliveryAddress.street,
            details: input.deliveryAddress.details,
          }
        : undefined,
    orderTotal: 0,
    countAsSpend: false,
  });

  const orderNumber = await generateOrderNumber();

  return OrderModel.create({
    orderNumber,
    source: 'website',
    customer: customer._id,
    customerSnapshot: {
      name: input.customer.name.trim(),
      phone: normalizePhone(input.customer.phone),
      altPhone: input.customer.altPhone ? normalizePhone(input.customer.altPhone) : undefined,
    },
    fulfillmentMethod: input.fulfillmentMethod,
    deliveryAddress: input.fulfillmentMethod === 'delivery' ? input.deliveryAddress : undefined,
    items: [
      {
        nameSnapshot: {
          en: `Custom Cake — Size ${input.customCake.size}`,
          ar: `تورتة حسب الطلب — مقاس ${input.customCake.size}`,
        },
        pricingType: 'custom_quote',
        quantity: 1,
        baseUnitPrice: 0,
        optionsTotal: 0,
        unitPrice: 0,
        unitCostSnapshot: 0,
        itemTotal: 0,
        itemCostTotal: 0,
        selectedOptions: [],
        specialInstructions: input.customCake.designDescription,
        customCakeDetails: input.customCake,
      },
    ],
    isCustomQuoteRequest: true,
    quoteApproved: false,
    subtotal: 0,
    discount: 0,
    deliveryFee: 0,
    packagingFee: 0,
    total: 0,
    totalCostSnapshot: 0,
    amountPaid: 0,
    refundedAmount: 0,
    remainingBalance: 0,
    paymentMethod: input.paymentMethod,
    paymentStatus: 'unpaid',
    orderStatus: 'new',
    preferredDate: input.preferredDate ? new Date(input.preferredDate) : undefined,
    customerNotes: input.customerNotes || '',
    customerUpdateMessage: 'Your custom cake quotation request has been received. Our owner will review the design and contact you with the final price.',
    statusHistory: [{ status: 'new', note: 'Custom cake quotation request submitted', changedAt: new Date() }],
  });
};

export const trackOrderPublic = async (orderNumber: string, phone: string) => {
  const normalizedPhone = normalizePhone(phone);
  const order = await OrderModel.findOne({
    orderNumber: orderNumber.toUpperCase().trim(),
    'customerSnapshot.phone': normalizedPhone,
  })
    .select(
      'orderNumber source fulfillmentMethod items subtotal discount deliveryFee packagingFee total amountPaid remainingBalance paymentMethod paymentStatus orderStatus isCustomQuoteRequest quoteApproved preferredDate preferredTimeSlot confirmedExpectedAt delayHistory customerUpdateMessage statusHistory cancelledReason createdAt updatedAt'
    )
    .lean();

  if (!order) {
    throw new AppError('Order not found. Please check your order number and phone number.', 404);
  }

  return order;
};

export const listOrdersAdmin = async (query: {
  status?: string;
  paymentStatus?: string;
  source?: string;
  search?: string;
  from?: string;
  to?: string;
  customQuote?: string;
  page?: number;
  limit?: number;
}) => {
  const filter: Record<string, unknown> = {};
  if (query.status) filter.orderStatus = query.status;
  if (query.paymentStatus) filter.paymentStatus = query.paymentStatus;
  if (query.source) filter.source = query.source;
  if (query.customQuote === 'true') filter.isCustomQuoteRequest = true;

  if (query.from || query.to) {
    const dateRange: Record<string, Date> = {};
    if (query.from) dateRange.$gte = new Date(query.from);
    if (query.to) {
      const end = new Date(query.to);
      end.setHours(23, 59, 59, 999);
      dateRange.$lte = end;
    }
    filter.createdAt = dateRange;
  }

  if (query.search?.trim()) {
    const regex = new RegExp(query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { orderNumber: regex },
      { 'customerSnapshot.name': regex },
      { 'customerSnapshot.phone': regex },
    ];
  }

  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 25));
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    OrderModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    OrderModel.countDocuments(filter),
  ]);

  return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
};

export const getOrderAdmin = async (id: string) => {
  const order = await OrderModel.findById(id).populate('customer').lean();
  if (!order) throw new AppError('Order not found', 404);
  const payments = await PaymentModel.find({ order: id }).sort({ createdAt: -1 }).lean();
  return { order, payments };
};

export const updateOrderStatus = async (
  id: string,
  adminId: string,
  payload: {
    orderStatus: IOrderStatus;
    note?: string;
    cancelledReason?: string;
    customerUpdateMessage?: string;
  }
) => {
  const order = await OrderModel.findById(id);
  if (!order) throw new AppError('Order not found', 404);

  if (order.isCustomQuoteRequest && !order.quoteApproved && payload.orderStatus === 'confirmed') {
    throw new AppError('Please set and approve the quoted price before confirming a custom cake order.', 400);
  }

  order.orderStatus = payload.orderStatus;
  if (payload.cancelledReason) order.cancelledReason = payload.cancelledReason;
  if (payload.customerUpdateMessage !== undefined) {
    order.customerUpdateMessage = payload.customerUpdateMessage;
  }
  if (payload.orderStatus === 'completed' || payload.orderStatus === 'delivered') {
    if (!order.completedAt) order.completedAt = new Date();
  }

  order.statusHistory.push({
    status: payload.orderStatus,
    note: payload.note || payload.cancelledReason,
    changedBy: adminId as unknown as typeof order.statusHistory[0]['changedBy'],
    changedAt: new Date(),
  });

  await order.save();
  return order;
};

type IOrderStatus =
  | 'new'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'out_for_delivery'
  | 'delivered'
  | 'completed'
  | 'cancelled';

export const updateOrderDetailsAdmin = async (
  id: string,
  payload: {
    deliveryFee?: number;
    packagingFee?: number;
    discount?: number;
    confirmedExpectedAt?: string | null;
    internalNotes?: string;
    customerUpdateMessage?: string;
    quotedPrice?: number;
    quoteApproved?: boolean;
  }
) => {
  const order = await OrderModel.findById(id);
  if (!order) throw new AppError('Order not found', 404);

  if (payload.quotedPrice !== undefined && order.isCustomQuoteRequest && order.items[0]) {
    order.items[0].baseUnitPrice = payload.quotedPrice;
    order.items[0].unitPrice = payload.quotedPrice;
    order.items[0].itemTotal = payload.quotedPrice * order.items[0].quantity;
    if (order.items[0].customCakeDetails) {
      order.items[0].customCakeDetails.quotedPrice = payload.quotedPrice;
    }
    order.subtotal = order.items.reduce((sum, item) => sum + item.itemTotal, 0);
  }

  if (payload.quoteApproved !== undefined) order.quoteApproved = payload.quoteApproved;
  if (payload.deliveryFee !== undefined) order.deliveryFee = payload.deliveryFee;
  if (payload.packagingFee !== undefined) order.packagingFee = payload.packagingFee;
  if (payload.discount !== undefined) order.discount = payload.discount;
  if (payload.confirmedExpectedAt !== undefined) {
    order.confirmedExpectedAt = payload.confirmedExpectedAt ? new Date(payload.confirmedExpectedAt) : undefined;
  }
  if (payload.internalNotes !== undefined) order.internalNotes = payload.internalNotes;
  if (payload.customerUpdateMessage !== undefined) order.customerUpdateMessage = payload.customerUpdateMessage;

  order.total = Math.max(
    0,
    Math.round((order.subtotal - order.discount + order.deliveryFee + order.packagingFee) * 100) / 100
  );
  order.remainingBalance = Math.max(0, Math.round((order.total - order.amountPaid) * 100) / 100);

  await order.save();
  await recalculateOrderPaymentTotals(order._id.toString());
  return OrderModel.findById(order._id);
};

export const recordOrderDelay = async (
  id: string,
  adminId: string,
  payload: { reason: string; newExpectedAt: string; customerMessage: string }
) => {
  const order = await OrderModel.findById(id);
  if (!order) throw new AppError('Order not found', 404);

  const newDate = new Date(payload.newExpectedAt);
  const previousExpectedAt = order.confirmedExpectedAt;

  order.delayHistory.push({
    reason: payload.reason,
    previousExpectedAt,
    newExpectedAt: newDate,
    customerMessage: payload.customerMessage,
    recordedBy: adminId as unknown as typeof order.delayHistory[0]['recordedBy'],
    recordedAt: new Date(),
  });

  order.confirmedExpectedAt = newDate;
  order.customerUpdateMessage = payload.customerMessage;
  await order.save();
  return order;
};
