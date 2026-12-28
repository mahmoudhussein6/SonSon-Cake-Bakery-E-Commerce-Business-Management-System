import { AppError } from '../../utils/AppError.js';
import { ProductModel } from '../products/model.js';
import { ReviewModel } from './model.js';

export const listPublicReviews = async (productId?: string) => {
  const filter: Record<string, unknown> = { isApproved: true };
  if (productId) filter.product = productId;

  const items = await ReviewModel.find(filter)
    .sort({ isFeatured: -1, createdAt: -1 })
    .limit(50)
    .lean();

  const totalCount = items.length;
  const averageRating =
    totalCount > 0
      ? Math.round((items.reduce((sum, r) => sum + r.rating, 0) / totalCount) * 10) / 10
      : 0;

  return { items, totalCount, averageRating };
};

export const listAllReviewsAdmin = async () => {
  return ReviewModel.find().sort({ createdAt: -1 }).limit(100).lean();
};

export const createReview = async (input: {
  customerName: string;
  rating: number;
  comment: string;
  productId?: string;
}) => {
  let productName;
  if (input.productId) {
    const product = await ProductModel.findById(input.productId).select('name').lean();
    if (product) {
      productName = product.name;
    }
  }

  return ReviewModel.create({
    customerName: input.customerName.trim(),
    rating: input.rating,
    comment: input.comment.trim(),
    product: input.productId || undefined,
    productName,
    isApproved: false, // Owner approves before public display
    isFeatured: false,
    source: 'website',
  });
};

export const updateReview = async (id: string, data: Record<string, unknown>) => {
  const review = await ReviewModel.findByIdAndUpdate(id, { $set: data }, { returnDocument: 'after' });
  if (!review) throw new AppError('Review not found', 404);
  return review;
};

export const deleteReview = async (id: string) => {
  const deleted = await ReviewModel.findByIdAndDelete(id);
  if (!deleted) throw new AppError('Review not found', 404);
  return { deleted: true };
};
