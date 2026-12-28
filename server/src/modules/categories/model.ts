import mongoose, { Schema, type Document } from 'mongoose';

export interface ICategory extends Document {
  slug: string;
  name: { en: string; ar: string };
  description: { en: string; ar: string };
  image?: { url: string; publicId: string };
  displayOrder: number;
  isSeasonal: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const categorySchema = new Schema<ICategory>(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: {
      en: { type: String, required: true, trim: true },
      ar: { type: String, required: true, trim: true },
    },
    description: {
      en: { type: String, default: '', trim: true },
      ar: { type: String, default: '', trim: true },
    },
    image: {
      url: { type: String },
      publicId: { type: String },
    },
    displayOrder: { type: Number, default: 0 },
    isSeasonal: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

categorySchema.index({ displayOrder: 1, isActive: 1 });

export const CategoryModel = mongoose.model<ICategory>('Category', categorySchema);
