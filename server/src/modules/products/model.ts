import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface IProductImage {
  url: string;
  publicId: string;
  alt?: string;
}

export interface IOptionChoice {
  _id?: Types.ObjectId;
  id: string;
  name: { en: string; ar: string };
  priceDelta: number;
  isActive: boolean;
  displayOrder: number;
  needsConfirmation?: boolean;
}

export interface IProductOptionGroup {
  _id?: Types.ObjectId;
  id: string;
  name: { en: string; ar: string };
  type: 'single' | 'multiple';
  required: boolean;
  isActive: boolean;
  displayOrder: number;
  choices: IOptionChoice[];
}

export interface IProduct extends Document {
  slug: string;
  name: { en: string; ar: string };
  description: { en: string; ar: string };
  shortDescription: { en: string; ar: string };
  category: Types.ObjectId;
  images: IProductImage[];
  price: number;
  cost: number;
  pricingType: 'fixed' | 'custom_quote';
  optionGroups: IProductOptionGroup[];
  isAvailable: boolean;
  isFeatured: boolean;
  isBestSeller: boolean;
  isSeasonal: boolean;
  isActive: boolean;
  needsConfirmation: boolean;
  confirmationNote?: string;
  displayOrder: number;
  preparationNote?: { en: string; ar: string };
  createdAt: Date;
  updatedAt: Date;
}

const optionChoiceSchema = new Schema<IOptionChoice>(
  {
    id: { type: String, required: true, trim: true },
    name: {
      en: { type: String, required: true, trim: true },
      ar: { type: String, required: true, trim: true },
    },
    priceDelta: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
    needsConfirmation: { type: Boolean, default: false },
  },
  { _id: false }
);

const optionGroupSchema = new Schema<IProductOptionGroup>(
  {
    id: { type: String, required: true, trim: true },
    name: {
      en: { type: String, required: true, trim: true },
      ar: { type: String, required: true, trim: true },
    },
    type: { type: String, enum: ['single', 'multiple'], default: 'single' },
    required: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
    choices: { type: [optionChoiceSchema], default: [] },
  },
  { _id: false }
);

const productSchema = new Schema<IProduct>(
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
    shortDescription: {
      en: { type: String, default: '', trim: true },
      ar: { type: String, default: '', trim: true },
    },
    category: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    images: {
      type: [
        {
          url: { type: String, required: true },
          publicId: { type: String, required: true },
          alt: { type: String },
        },
      ],
      default: [],
    },
    price: { type: Number, required: true, min: 0, default: 0 },
    cost: { type: Number, default: 0, min: 0 },
    pricingType: { type: String, enum: ['fixed', 'custom_quote'], default: 'fixed' },
    optionGroups: { type: [optionGroupSchema], default: [] },
    isAvailable: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    isBestSeller: { type: Boolean, default: false },
    isSeasonal: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    needsConfirmation: { type: Boolean, default: false },
    confirmationNote: { type: String },
    displayOrder: { type: Number, default: 0 },
    preparationNote: {
      en: { type: String },
      ar: { type: String },
    },
  },
  { timestamps: true }
);

productSchema.index({ category: 1, isActive: 1, displayOrder: 1 });
productSchema.index({ isFeatured: 1, isActive: 1 });
productSchema.index({ isBestSeller: 1, isActive: 1 });
productSchema.index({ 'name.en': 'text', 'name.ar': 'text', 'description.en': 'text', 'description.ar': 'text' });

export const ProductModel = mongoose.model<IProduct>('Product', productSchema);
