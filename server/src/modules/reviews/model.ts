import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface IReview extends Document {
  customerName: string;
  rating: number;
  comment: string;
  product?: Types.ObjectId;
  productName?: { en: string; ar: string };
  isApproved: boolean;
  isFeatured: boolean;
  source: 'website' | 'seed';
  createdAt: Date;
  updatedAt: Date;
}

const reviewSchema = new Schema<IReview>(
  {
    customerName: { type: String, required: true, trim: true, maxlength: 100 },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: '', trim: true, maxlength: 1000 },
    product: { type: Schema.Types.ObjectId, ref: 'Product' },
    productName: {
      en: { type: String },
      ar: { type: String },
    },
    isApproved: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false },
    source: { type: String, enum: ['website', 'seed'], default: 'website' },
  },
  { timestamps: true }
);

reviewSchema.index({ isApproved: 1, createdAt: -1 });
reviewSchema.index({ product: 1, isApproved: 1 });

export const ReviewModel = mongoose.model<IReview>('Review', reviewSchema);
