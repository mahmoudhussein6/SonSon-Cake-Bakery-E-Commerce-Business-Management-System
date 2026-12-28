import mongoose, { Schema, type Document } from 'mongoose';

export interface ISavedAddress {
  label?: string;
  governorate?: string;
  area?: string;
  street: string;
  details?: string;
}

export interface ICustomer extends Document {
  name: string;
  phone: string;
  altPhone?: string;
  addresses: ISavedAddress[];
  totalOrders: number;
  totalSpent: number;
  lastOrderAt?: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const customerSchema = new Schema<ICustomer>(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, unique: true, trim: true },
    altPhone: { type: String, trim: true },
    addresses: {
      type: [
        {
          label: { type: String, trim: true },
          governorate: { type: String, trim: true },
          area: { type: String, trim: true },
          street: { type: String, required: true, trim: true },
          details: { type: String, trim: true },
        },
      ],
      default: [],
    },
    totalOrders: { type: Number, default: 0, min: 0 },
    totalSpent: { type: Number, default: 0, min: 0 },
    lastOrderAt: { type: Date },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

customerSchema.index({ name: 'text', phone: 'text' });

export const CustomerModel = mongoose.model<ICustomer>('Customer', customerSchema);
