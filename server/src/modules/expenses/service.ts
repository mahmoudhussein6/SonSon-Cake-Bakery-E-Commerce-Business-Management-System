import { deleteFromCloudinary } from '../../config/cloudinary.js';
import { AppError } from '../../utils/AppError.js';
import { OrderModel } from '../orders/model.js';
import { ExpenseModel } from './model.js';

export const listExpenses = async (query: {
  category?: string;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}) => {
  const filter: Record<string, unknown> = {};
  if (query.category) filter.category = query.category;
  if (query.from || query.to) {
    const dateRange: Record<string, Date> = {};
    if (query.from) dateRange.$gte = new Date(query.from);
    if (query.to) {
      const end = new Date(query.to);
      end.setHours(23, 59, 59, 999);
      dateRange.$lte = end;
    }
    filter.date = dateRange;
  }

  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 30));
  const skip = (page - 1) * limit;

  const [items, total, totalsAgg] = await Promise.all([
    ExpenseModel.find(filter).sort({ date: -1, createdAt: -1 }).skip(skip).limit(limit).lean(),
    ExpenseModel.countDocuments(filter),
    ExpenseModel.aggregate([
      { $match: filter },
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
    ]),
  ]);

  const byCategory: Record<string, number> = { packaging: 0, delivery: 0, electricity: 0, other: 0 };
  let totalAmount = 0;
  for (const row of totalsAgg) {
    byCategory[row._id] = Math.round(row.total * 100) / 100;
    totalAmount += row.total;
  }

  return {
    items,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    summary: { totalAmount: Math.round(totalAmount * 100) / 100, byCategory },
  };
};

export const createExpense = async (adminId: string, data: Record<string, unknown>) => {
  let orderRef;
  if (data.orderNumber) {
    const order = await OrderModel.findOne({ orderNumber: String(data.orderNumber).toUpperCase().trim() }).select('_id');
    if (order) orderRef = order._id;
  }
  return ExpenseModel.create({
    ...data,
    date: data.date ? new Date(String(data.date)) : new Date(),
    orderRef,
    createdBy: adminId,
  });
};

export const updateExpense = async (id: string, data: Record<string, unknown>) => {
  const expense = await ExpenseModel.findById(id);
  if (!expense) throw new AppError('Expense not found', 404);
  Object.assign(expense, data);
  if (data.date) expense.date = new Date(String(data.date));
  await expense.save();
  return expense;
};

export const deleteExpense = async (id: string) => {
  const deleted = await ExpenseModel.findByIdAndDelete(id);
  if (!deleted) throw new AppError('Expense not found', 404);
  if (deleted.receiptImage?.publicId) {
    await deleteFromCloudinary(deleted.receiptImage.publicId);
  }
  return { deleted: true };
};
