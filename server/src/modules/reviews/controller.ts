import type { Request, Response } from 'express';
import { sendSuccess } from '../../utils/apiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import * as service from './service.js';

export const listPublic = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.listPublicReviews(req.query.productId as string | undefined);
  sendSuccess(res, data);
});

export const listAdmin = asyncHandler(async (_req: Request, res: Response) => {
  const data = await service.listAllReviewsAdmin();
  sendSuccess(res, data);
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.createReview(req.body);
  sendSuccess(res, data, 'Thank you! Your review has been submitted for approval.', 201);
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.updateReview(String(req.params.id), req.body);
  sendSuccess(res, data, 'Review updated');
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.deleteReview(String(req.params.id));
  sendSuccess(res, data, 'Review deleted');
});
