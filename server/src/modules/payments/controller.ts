import type { Request, Response } from 'express';
import { sendSuccess } from '../../utils/apiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import * as service from './service.js';

export const list = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.listPayments({
    verificationStatus: req.query.verificationStatus as string | undefined,
    method: req.query.method as string | undefined,
    orderNumber: req.query.orderNumber as string | undefined,
    type: req.query.type as string | undefined,
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 30,
  });
  sendSuccess(res, data.items, 'Payments retrieved', 200, {
    page: data.page,
    limit: data.limit,
    total: data.total,
    totalPages: data.totalPages,
  });
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.createPaymentAdmin(req.admin!.id, req.body);
  sendSuccess(res, data, 'Payment recorded', 201);
});

export const verify = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.verifyPayment(String(req.params.id), req.admin!.id, req.body);
  sendSuccess(res, data, 'Payment status updated');
});
