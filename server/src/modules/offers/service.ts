import { AppError } from '../../utils/AppError.js';
import { OfferModel } from './model.js';

export const listActiveOffers = async () => {
  const now = new Date();
  return OfferModel.find({
    isActive: true,
    startDate: { $lte: now },
    endDate: { $gte: now },
  })
    .populate('applicableProducts', 'name price slug images')
    .populate('applicableCategories', 'name slug')
    .sort({ displayOrder: 1, createdAt: -1 })
    .lean();
};

export const listAllOffers = async () => {
  return OfferModel.find()
    .populate('applicableProducts', 'name price slug')
    .populate('applicableCategories', 'name slug')
    .sort({ displayOrder: 1, createdAt: -1 })
    .lean();
};

export const createOffer = async (data: Record<string, unknown>) => {
  const start = new Date(data.startDate as string);
  const end = new Date(data.endDate as string);
  if (end <= start) throw new AppError('End date must be after start date', 400);
  return OfferModel.create({ ...data, startDate: start, endDate: end });
};

export const updateOffer = async (id: string, data: Record<string, unknown>) => {
  const offer = await OfferModel.findById(id);
  if (!offer) throw new AppError('Offer not found', 404);
  Object.assign(offer, data);
  if (data.startDate) offer.startDate = new Date(data.startDate as string);
  if (data.endDate) offer.endDate = new Date(data.endDate as string);
  if (offer.endDate <= offer.startDate) throw new AppError('End date must be after start date', 400);
  await offer.save();
  return offer;
};

export const deleteOffer = async (id: string) => {
  const deleted = await OfferModel.findByIdAndDelete(id);
  if (!deleted) throw new AppError('Offer not found', 404);
  return { deleted: true };
};

export const validateOfferDiscount = async (
  code: string,
  subtotal: number,
  productIds: string[],
  categoryIds: string[]
) => {
  const now = new Date();
  const offer = await OfferModel.findOne({
    code: code.toUpperCase().trim(),
    isActive: true,
    startDate: { $lte: now },
    endDate: { $gte: now },
  });

  if (!offer) {
    throw new AppError('Offer code is invalid or expired', 400);
  }
  if (offer.minOrderAmount > 0 && subtotal < offer.minOrderAmount) {
    throw new AppError(`Minimum order amount for this offer is ${offer.minOrderAmount} EGP`, 400);
  }

  const hasProductScope = offer.applicableProducts.length > 0;
  const hasCategoryScope = offer.applicableCategories.length > 0;
  if (hasProductScope || hasCategoryScope) {
    const productMatch = productIds.some((id) =>
      offer.applicableProducts.some((p) => p.toString() === id)
    );
    const categoryMatch = categoryIds.some((id) =>
      offer.applicableCategories.some((c) => c.toString() === id)
    );
    if (!productMatch && !categoryMatch) {
      throw new AppError('This offer does not apply to the selected items', 400);
    }
  }

  let discountAmount = 0;
  if (offer.type === 'fixed_discount') {
    discountAmount = Math.min(subtotal, offer.discountValue);
  } else if (offer.type === 'percentage_discount') {
    discountAmount = (subtotal * offer.discountValue) / 100;
    if (offer.maxDiscountAmount && discountAmount > offer.maxDiscountAmount) {
      discountAmount = offer.maxDiscountAmount;
    }
  }

  return {
    offer,
    discountAmount: Math.round(discountAmount * 100) / 100,
  };
};
