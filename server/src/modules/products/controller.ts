import type { Request, Response } from 'express';
import { uploadBufferToCloudinary } from '../../config/cloudinary.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { AppError } from '../../utils/AppError.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import * as service from './service.js';

export const listPublic = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.listProducts({
    category: req.query.category as string | undefined,
    search: req.query.search as string | undefined,
    featured: req.query.featured as string | undefined,
    bestSeller: req.query.bestSeller as string | undefined,
    seasonal: req.query.seasonal as string | undefined,
    pricingType: req.query.pricingType as string | undefined,
    available: req.query.available as string | undefined,
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 100,
    includeInactive: false,
  });
  sendSuccess(res, data.items, 'Products retrieved', 200, {
    page: data.page,
    limit: data.limit,
    total: data.total,
    totalPages: data.totalPages,
  });
});

export const listAdmin = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.listProducts({
    category: req.query.category as string | undefined,
    search: req.query.search as string | undefined,
    featured: req.query.featured as string | undefined,
    bestSeller: req.query.bestSeller as string | undefined,
    seasonal: req.query.seasonal as string | undefined,
    pricingType: req.query.pricingType as string | undefined,
    available: req.query.available as string | undefined,
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 100,
    includeInactive: true,
  });
  sendSuccess(res, data.items, 'Products retrieved', 200, {
    page: data.page,
    limit: data.limit,
    total: data.total,
    totalPages: data.totalPages,
  });
});

export const getOne = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.getProductByIdOrSlug(String(req.params.id), false);
  sendSuccess(res, data);
});

export const getOneAdmin = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.getProductByIdOrSlug(String(req.params.id), true);
  sendSuccess(res, data);
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.createProduct(req.body);
  sendSuccess(res, data, 'Product created', 201);
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.updateProduct(String(req.params.id), req.body);
  sendSuccess(res, data, 'Product updated');
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.deleteProduct(String(req.params.id));
  sendSuccess(res, data, 'Product deleted');
});

export const uploadImages = asyncHandler(async (req: Request, res: Response) => {
  const files = req.files as Express.Multer.File[] | undefined;
  if (!files || files.length === 0) throw new AppError('At least one image file is required', 400);

  const uploads = await Promise.all(
    files.map((file) => uploadBufferToCloudinary(file.buffer, 'products', file.mimetype))
  );
  sendSuccess(res, uploads, 'Images uploaded', 201);
});
