import mongoose from 'mongoose';
import { deleteFromCloudinary } from '../../config/cloudinary.js';
import { AppError } from '../../utils/AppError.js';
import { CategoryModel } from '../categories/model.js';
import { ProductModel } from './model.js';

const slugify = (text: string) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export interface ProductQuery {
  category?: string;
  search?: string;
  featured?: string;
  bestSeller?: string;
  seasonal?: string;
  pricingType?: string;
  available?: string;
  includeInactive?: boolean;
  page?: number;
  limit?: number;
}

export const listProducts = async (query: ProductQuery) => {
  const filter: Record<string, unknown> = {};

  if (!query.includeInactive) {
    filter.isActive = true;
  }

  if (query.category) {
    if (mongoose.isValidObjectId(query.category)) {
      filter.category = query.category;
    } else {
      const cat = await CategoryModel.findOne({ slug: query.category.toLowerCase() }).select('_id');
      if (!cat) {
        return { items: [], total: 0, page: 1, limit: 50, totalPages: 0 };
      }
      filter.category = cat._id;
    }
  }

  if (query.featured === 'true') filter.isFeatured = true;
  if (query.bestSeller === 'true') filter.isBestSeller = true;
  if (query.seasonal === 'true') filter.isSeasonal = true;
  if (query.available === 'true') filter.isAvailable = true;
  if (query.available === 'false') filter.isAvailable = false;
  if (query.pricingType) filter.pricingType = query.pricingType;

  if (query.search?.trim()) {
    const regex = new RegExp(query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { 'name.en': regex },
      { 'name.ar': regex },
      { 'shortDescription.en': regex },
      { 'shortDescription.ar': regex },
    ];
  }

  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(200, Math.max(1, Number(query.limit) || 100));
  const skip = (page - 1) * limit;

  const projection = query.includeInactive ? '' : '-cost';

  const [items, total] = await Promise.all([
    ProductModel.find(filter)
      .select(projection)
      .populate('category', 'name slug isSeasonal isActive')
      .sort({ displayOrder: 1, createdAt: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    ProductModel.countDocuments(filter),
  ]);

  return {
    items,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
};

export const getProductByIdOrSlug = async (idOrSlug: string, includeCost = false) => {
  const projection = includeCost ? '' : '-cost';
  const query = mongoose.isValidObjectId(idOrSlug)
    ? ProductModel.findById(idOrSlug)
    : ProductModel.findOne({ slug: idOrSlug.toLowerCase() });

  const product = await query.select(projection).populate('category', 'name slug isSeasonal isActive').lean();
  if (!product) throw new AppError('Product not found', 404);
  return product;
};

export const createProduct = async (data: Record<string, unknown>) => {
  const categoryExists = await CategoryModel.exists({ _id: String(data.category) });
  if (!categoryExists) throw new AppError('Selected category does not exist', 400);

  const name = data.name as { en: string; ar: string };
  const slug = (data.slug as string) || `${slugify(name.en)}-${Date.now().toString(36).slice(-4)}`;

  const product = await ProductModel.create({ ...data, slug });
  return ProductModel.findById(product._id).populate('category', 'name slug isSeasonal isActive');
};

export const updateProduct = async (id: string, data: Record<string, unknown>) => {
  const product = await ProductModel.findById(id);
  if (!product) throw new AppError('Product not found', 404);

  if (data.category) {
    const categoryExists = await CategoryModel.exists({ _id: String(data.category) });
    if (!categoryExists) throw new AppError('Selected category does not exist', 400);
  }

  Object.assign(product, data);
  await product.save();
  return ProductModel.findById(product._id).populate('category', 'name slug isSeasonal isActive');
};

export const deleteProduct = async (id: string) => {
  const deleted = await ProductModel.findByIdAndDelete(id);
  if (!deleted) throw new AppError('Product not found', 404);

  for (const img of deleted.images) {
    if (img.publicId) {
      await deleteFromCloudinary(img.publicId);
    }
  }
  return { deleted: true };
};
