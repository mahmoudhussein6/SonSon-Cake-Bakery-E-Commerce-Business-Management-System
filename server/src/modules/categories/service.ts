import { deleteFromCloudinary } from '../../config/cloudinary.js';
import { AppError } from '../../utils/AppError.js';
import { ProductModel } from '../products/model.js';
import { CategoryModel } from './model.js';

const slugify = (text: string) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export const listCategories = async (includeInactive = false) => {
  const filter = includeInactive ? {} : { isActive: true };
  const categories = await CategoryModel.find(filter).sort({ displayOrder: 1, createdAt: 1 }).lean();

  const counts = await ProductModel.aggregate([
    { $match: includeInactive ? {} : { isActive: true } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]));

  return categories.map((cat) => ({
    ...cat,
    productCount: countMap.get(cat._id.toString()) ?? 0,
  }));
};

export const getCategoryById = async (id: string) => {
  const category = await CategoryModel.findById(id).lean();
  if (!category) throw new AppError('Category not found', 404);
  return category;
};

export const createCategory = async (data: Record<string, unknown>) => {
  const name = data.name as { en: string; ar: string };
  const slug = (data.slug as string) || `${slugify(name.en)}-${Date.now().toString(36).slice(-4)}`;
  return CategoryModel.create({ ...data, slug });
};

export const updateCategory = async (id: string, data: Record<string, unknown>) => {
  const existing = await CategoryModel.findById(id);
  if (!existing) throw new AppError('Category not found', 404);
  Object.assign(existing, data);
  await existing.save();
  return existing;
};

export const deleteCategory = async (id: string) => {
  const productCount = await ProductModel.countDocuments({ category: id });
  if (productCount > 0) {
    throw new AppError('Cannot delete category with existing products. Archive/deactivate it instead.', 400);
  }
  const deleted = await CategoryModel.findByIdAndDelete(id);
  if (!deleted) throw new AppError('Category not found', 404);
  if (deleted.image?.publicId) {
    await deleteFromCloudinary(deleted.image.publicId);
  }
  return { deleted: true };
};
