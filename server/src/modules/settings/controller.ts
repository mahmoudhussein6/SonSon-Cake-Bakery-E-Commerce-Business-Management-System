import type { Request, Response } from 'express';
import { uploadBufferToCloudinary } from '../../config/cloudinary.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { AppError } from '../../utils/AppError.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import * as service from './service.js';

export const getPublicSettings = asyncHandler(async (_req: Request, res: Response) => {
  const settings = await service.getSettings();
  sendSuccess(res, settings);
});

export const updateAdminSettings = asyncHandler(async (req: Request, res: Response) => {
  const settings = await service.updateSettings(req.body);
  sendSuccess(res, settings, 'Settings updated');
});

export const uploadAsset = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) throw new AppError('Image file is required', 400);
  const uploaded = await uploadBufferToCloudinary(req.file.buffer, 'brand', req.file.mimetype);
  sendSuccess(res, uploaded, 'Asset uploaded', 201);
});
