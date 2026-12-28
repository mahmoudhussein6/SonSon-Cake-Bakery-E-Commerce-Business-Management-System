import type { Request, Response } from 'express';
import { sendSuccess } from '../../utils/apiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import * as service from './service.js';

export const list = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.listCustomers(
    req.query.search as string | undefined,
    Number(req.query.page) || 1,
    Number(req.query.limit) || 30
  );
  sendSuccess(res, data.items, 'Customers retrieved', 200, {
    page: data.page,
    limit: data.limit,
    total: data.total,
    totalPages: data.totalPages,
  });
});

export const getOne = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.getCustomerWithOrders(String(req.params.id));
  sendSuccess(res, data);
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.updateCustomer(String(req.params.id), req.body);
  sendSuccess(res, data, 'Customer updated');
});
