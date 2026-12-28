import mongoose, { Schema, type Document, type Types } from 'mongoose';
import type { PaymentMethod } from '../orders/model.js';

export type PaymentVerificationStatus = 'pending_verification' | 'verified' | 'rejected' | 'refunded';

export interface IPayment extends Document {
  order: Types.ObjectId;
  orderNumber: string;
  amount: number;
  method: PaymentMethod;
  transactionReference?: string;
  senderPhoneOrAccount?: string;
  paymentDate: Date;
  verificationStatus: PaymentVerificationStatus;
  verifiedBy?: Types.ObjectId;
  verifiedAt?: Date;
  type: 'payment' | 'refund';
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const paymentSchema = new Schema<IPayment>(
  {
    order: { type: Schema.Types.ObjectId, ref: 'Order', required: true },
    orderNumber: { type: String, required: true, uppercase: true, trim: true },
    amount: { type: Number, required: true, min: 0.01 },
    method: { type: String, enum: ['cash', 'vodafone_cash', 'instapay'], required: true },
    transactionReference: { type: String, trim: true },
    senderPhoneOrAccount: { type: String, trim: true },
    paymentDate: { type: Date, default: Date.now },
    verificationStatus: {
      type: String,
      enum: ['pending_verification', 'verified', 'rejected', 'refunded'],
      default: 'pending_verification',
    },
    verifiedBy: { type: Schema.Types.ObjectId, ref: 'Admin' },
    verifiedAt: { type: Date },
    type: { type: String, enum: ['payment', 'refund'], default: 'payment' },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

paymentSchema.index({ order: 1, createdAt: -1 });
paymentSchema.index({ verificationStatus: 1, paymentDate: -1 });

export const PaymentModel = mongoose.model<IPayment>('Payment', paymentSchema);
