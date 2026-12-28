import { AppError } from '../../utils/AppError.js';
import { OrderModel } from '../orders/model.js';
import { recalculateOrderPaymentTotals } from '../orders/service.js';
import { PaymentModel } from './model.js';

export const listPayments = async (query: {
  verificationStatus?: string;
  method?: string;
  orderNumber?: string;
  type?: string;
  page?: number;
  limit?: number;
}) => {
  const filter: Record<string, unknown> = {};
  if (query.verificationStatus) filter.verificationStatus = query.verificationStatus;
  if (query.method) filter.method = query.method;
  if (query.type) filter.type = query.type;
  if (query.orderNumber?.trim()) {
    filter.orderNumber = new RegExp(query.orderNumber.trim(), 'i');
  }

  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 30));
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    PaymentModel.find(filter)
      .populate('order', 'customerSnapshot total orderStatus paymentStatus remainingBalance')
      .populate('verifiedBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    PaymentModel.countDocuments(filter),
  ]);

  return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
};

export const createPaymentAdmin = async (
  adminId: string,
  input: {
    orderId: string;
    amount: number;
    method: 'cash' | 'vodafone_cash' | 'instapay';
    transactionReference?: string;
    senderPhoneOrAccount?: string;
    paymentDate?: string;
    type: 'payment' | 'refund';
    verificationStatus?: 'pending_verification' | 'verified' | 'rejected' | 'refunded';
    notes?: string;
  }
) => {
  const order = await OrderModel.findById(input.orderId);
  if (!order) throw new AppError('Order not found', 404);

  // Admin can directly verify cash payments; electronic payments default to pending unless admin explicitly verifies
  const status =
    input.verificationStatus ||
    (input.type === 'refund'
      ? 'refunded'
      : input.method === 'cash'
        ? 'verified'
        : 'pending_verification');

  const payment = await PaymentModel.create({
    order: order._id,
    orderNumber: order.orderNumber,
    amount: input.amount,
    method: input.method,
    transactionReference: input.transactionReference,
    senderPhoneOrAccount: input.senderPhoneOrAccount,
    paymentDate: input.paymentDate ? new Date(input.paymentDate) : new Date(),
    type: input.type,
    verificationStatus: status,
    verifiedBy: status === 'verified' || status === 'refunded' ? adminId : undefined,
    verifiedAt: status === 'verified' || status === 'refunded' ? new Date() : undefined,
    notes: input.notes || '',
  });

  const updatedOrder = await recalculateOrderPaymentTotals(order._id.toString());
  return { payment, order: updatedOrder };
};

export const verifyPayment = async (
  paymentId: string,
  adminId: string,
  payload: { verificationStatus: 'verified' | 'rejected' | 'refunded'; notes?: string }
) => {
  const payment = await PaymentModel.findById(paymentId);
  if (!payment) throw new AppError('Payment transaction not found', 404);

  payment.verificationStatus = payload.verificationStatus;
  payment.verifiedBy = adminId as unknown as typeof payment.verifiedBy;
  payment.verifiedAt = new Date();
  if (payload.notes !== undefined) payment.notes = payload.notes;
  await payment.save();

  const updatedOrder = await recalculateOrderPaymentTotals(payment.order.toString());
  return { payment, order: updatedOrder };
};
