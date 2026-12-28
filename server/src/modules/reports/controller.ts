import type { Request, Response } from 'express';
import { sendSuccess } from '../../utils/apiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import * as service from './service.js';

export const dashboard = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.getDashboardOverview(
    req.query.from as string | undefined,
    req.query.to as string | undefined
  );
  sendSuccess(res, data);
});

export const financial = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.getFinancialReport(
    req.query.from as string | undefined,
    req.query.to as string | undefined
  );
  sendSuccess(res, data);
});
