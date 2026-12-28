import mongoose, { Schema, type Document, type Types } from 'mongoose';

export type OfferType = 'fixed_discount' | 'percentage_discount' | 'bundle' | 'seasonal';

export interface IOffer extends Document {
  title: { en: string; ar: string };
  description: { en: string; ar: string };
  code?: string;
  type: OfferType;
  discountValue: number;
  maxDiscountAmount?: number;
  minOrderAmount: number;
  bundlePrice?: number;
  applicableProducts: Types.ObjectId[];
  applicableCategories: Types.ObjectId[];
  startDate: Date;
  endDate: Date;
  isActive: boolean;
  allowStacking: boolean;
  bannerImage?: { url: string; publicId: string };
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const offerSchema = new Schema<IOffer>(
  {
    title: {
      en: { type: String, required: true, trim: true },
      ar: { type: String, required: true, trim: true },
    },
    description: {
      en: { type: String, default: '', trim: true },
      ar: { type: String, default: '', trim: true },
    },
    code: { type: String, uppercase: true, trim: true, sparse: true },
    type: {
      type: String,
      enum: ['fixed_discount', 'percentage_discount', 'bundle', 'seasonal'],
      required: true,
    },
    discountValue: { type: Number, default: 0, min: 0 },
    maxDiscountAmount: { type: Number, min: 0 },
    minOrderAmount: { type: Number, default: 0, min: 0 },
    bundlePrice: { type: Number, min: 0 },
    applicableProducts: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
    applicableCategories: [{ type: Schema.Types.ObjectId, ref: 'Category' }],
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
    allowStacking: { type: Boolean, default: false },
    bannerImage: {
      url: { type: String },
      publicId: { type: String },
    },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

offerSchema.index({ isActive: 1, startDate: 1, endDate: 1 });

export const OfferModel = mongoose.model<IOffer>('Offer', offerSchema);
