import { AppError } from '../../utils/AppError.js';
import { OrderModel } from '../orders/model.js';
import { CustomerModel } from './model.js';

export const normalizePhone = (phone: string): string => phone.replace(/\s+/g, '').trim();

export const upsertCustomerFromOrder = async (input: {
  name: string;
  phone: string;
  altPhone?: string;
  address?: { governorate?: string; area?: string; street: string; details?: string };
  orderTotal: number;
  countAsSpend?: boolean;
}) => {
  const phone = normalizePhone(input.phone);
  let customer = await CustomerModel.findOne({ phone });

  if (!customer) {
    customer = await CustomerModel.create({
      name: input.name.trim(),
      phone,
      altPhone: input.altPhone ? normalizePhone(input.altPhone) : undefined,
      addresses: input.address ? [input.address] : [],
      totalOrders: 1,
      totalSpent: input.countAsSpend ? input.orderTotal : 0,
      lastOrderAt: new Date(),
    });
    return customer;
  }

  customer.name = input.name.trim();
  if (input.altPhone) customer.altPhone = normalizePhone(input.altPhone);
  customer.totalOrders += 1;
  if (input.countAsSpend) customer.totalSpent += input.orderTotal;
  customer.lastOrderAt = new Date();

  if (input.address?.street) {
    const exists = customer.addresses.some(
      (a) => a.street.toLowerCase() === input.address!.street.toLowerCase()
    );
    if (!exists) {
      customer.addresses.unshift(input.address);
      if (customer.addresses.length > 5) customer.addresses.pop();
    }
  }

  await customer.save();
  return customer;
};

export const listCustomers = async (search?: string, page = 1, limit = 30) => {
  const filter: Record<string, unknown> = {};
  if (search?.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { phone: regex }, { altPhone: regex }];
  }

  const skip = (Math.max(1, page) - 1) * Math.min(100, limit);
  const [items, total] = await Promise.all([
    CustomerModel.find(filter).sort({ lastOrderAt: -1, createdAt: -1 }).skip(skip).limit(limit).lean(),
    CustomerModel.countDocuments(filter),
  ]);

  return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
};

export const getCustomerWithOrders = async (id: string) => {
  const customer = await CustomerModel.findById(id).lean();
  if (!customer) throw new AppError('Customer not found', 404);

  const orders = await OrderModel.find({ customer: id })
    .select('orderNumber source total orderStatus paymentStatus paymentMethod createdAt fulfillmentMethod')
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  return { customer, orders };
};

export const updateCustomer = async (id: string, data: Record<string, unknown>) => {
  const customer = await CustomerModel.findByIdAndUpdate(id, { $set: data }, { returnDocument: "after" });
  if (!customer) throw new AppError('Customer not found', 404);
  return customer;
};
