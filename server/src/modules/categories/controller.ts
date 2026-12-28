import type { Request, Response } from 'express';
import { uploadBufferToCloudinary } from '../../config/cloudinary.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { AppError } from '../../utils/AppError.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import * as service from './service.js';

export const listPublic = asyncHandler(async (_req: Request, res: Response) => {
  const data = await service.listCategories(false);
  sendSuccess(res, data);
});

export const listAdmin = asyncHandler(async (_req: Request, res: Response) => {
  const data = await service.listCategories(true);
  sendSuccess(res, data);
});

export const getOne = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.getCategoryById(String(req.params.id));
  sendSuccess(res, data);
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.createCategory(req.body);
  sendSuccess(res, data, 'Category created', 201);
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.updateCategory(String(req.params.id), req.body);
  sendSuccess(res, data, 'Category updated');
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.deleteCategory(String(req.params.id));
  sendSuccess(res, data, 'Category deleted');
});

export const uploadImage = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) throw new AppError('Image file is required', 400);
  const uploaded = await uploadBufferToCloudinary(req.file.buffer, 'categories', req.file.mimetype);
  sendSuccess(res, uploaded, 'Image uploaded', 201);
});
