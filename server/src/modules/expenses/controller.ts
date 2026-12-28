import type { Request, Response } from 'express';
import { uploadBufferToCloudinary } from '../../config/cloudinary.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { AppError } from '../../utils/AppError.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import * as service from './service.js';

export const list = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.listExpenses({
    category: req.query.category as string | undefined,
    from: req.query.from as string | undefined,
    to: req.query.to as string | undefined,
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 30,
  });
  sendSuccess(res, data.items, 'Expenses retrieved', 200, {
    page: data.page,
    limit: data.limit,
    total: data.total,
    totalPages: data.totalPages,
    summary: data.summary,
  });
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.createExpense(req.admin!.id, req.body);
  sendSuccess(res, data, 'Expense recorded', 201);
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.updateExpense(String(req.params.id), req.body);
  sendSuccess(res, data, 'Expense updated');
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.deleteExpense(String(req.params.id));
  sendSuccess(res, data, 'Expense deleted');
});

export const uploadReceipt = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) throw new AppError('Receipt image is required', 400);
  const uploaded = await uploadBufferToCloudinary(req.file.buffer, 'receipts', req.file.mimetype);
  sendSuccess(res, uploaded, 'Receipt uploaded', 201);
});
