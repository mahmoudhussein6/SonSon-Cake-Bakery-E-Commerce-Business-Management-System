import type { Request, Response } from 'express';
import { sendSuccess } from '../../utils/apiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import * as service from './service.js';

export const listPublic = asyncHandler(async (_req: Request, res: Response) => {
  const data = await service.listActiveOffers();
  sendSuccess(res, data);
});

export const listAdmin = asyncHandler(async (_req: Request, res: Response) => {
  const data = await service.listAllOffers();
  sendSuccess(res, data);
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.createOffer(req.body);
  sendSuccess(res, data, 'Offer created', 201);
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.updateOffer(String(req.params.id), req.body);
  sendSuccess(res, data, 'Offer updated');
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.deleteOffer(String(req.params.id));
  sendSuccess(res, data, 'Offer deleted');
});
