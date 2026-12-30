import type { Request, Response } from 'express';
import { uploadBufferToCloudinary } from '../../config/cloudinary.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { AppError } from '../../utils/AppError.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import {
  computeCheckoutRequestHash,
  validateIdempotencyKey,
} from '../../utils/idempotency.js';
import * as service from './service.js';

export const createPublic = asyncHandler(async (req: Request, res: Response) => {
  const key = validateIdempotencyKey(req.headers['idempotency-key']);
  const requestHash = computeCheckoutRequestHash(req.body);

  const { order, isDuplicate } = await service.createOrder(req.body, false, {
    key,
    requestHash,
  });

  res.status(isDuplicate ? 200 : 201).json({
    success: true,
    message: isDuplicate ? 'Existing order returned' : 'Order created successfully',
    data: {
      orderId: order._id.toString(),
      orderNumber: order.orderNumber,
      total: order.total,
      orderStatus: order.orderStatus,
      paymentStatus: order.paymentStatus,
      isCustomQuoteRequest: order.isCustomQuoteRequest,
    },
    isDuplicate,
  });
});

export const createCustomCakePublic = asyncHandler(async (req: Request, res: Response) => {
  const order = await service.createCustomCakeOrder(req.body);
  sendSuccess(res, order, 'Custom cake request submitted', 201);
});

export const uploadReferenceImage = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) throw new AppError('Reference image is required', 400);
  const uploaded = await uploadBufferToCloudinary(req.file.buffer, 'custom-cakes', req.file.mimetype);
  sendSuccess(res, uploaded, 'Reference image uploaded', 201);
});

export const track = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.trackOrderPublic(req.body.orderNumber, req.body.phone);
  sendSuccess(res, data);
});

export const createManualAdmin = asyncHandler(async (req: Request, res: Response) => {
  const { order } = await service.createOrder(
    { ...req.body, source: req.body.source || 'whatsapp' },
    true
  );
  sendSuccess(res, order, 'Order created manually', 201);
});

export const listAdmin = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.listOrdersAdmin({
    status: req.query.status as string | undefined,
    paymentStatus: req.query.paymentStatus as string | undefined,
    source: req.query.source as string | undefined,
    search: req.query.search as string | undefined,
    from: req.query.from as string | undefined,
    to: req.query.to as string | undefined,
    customQuote: req.query.customQuote as string | undefined,
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 25,
  });
  sendSuccess(res, data.items, 'Orders retrieved', 200, {
    page: data.page,
    limit: data.limit,
    total: data.total,
    totalPages: data.totalPages,
  });
});

export const getOneAdmin = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.getOrderAdmin(String(req.params.id));
  sendSuccess(res, data);
});

export const updateStatus = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.updateOrderStatus(String(req.params.id), req.admin!.id, req.body);
  sendSuccess(res, data, 'Order status updated');
});

export const updateDetails = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.updateOrderDetailsAdmin(String(req.params.id), req.body);
  sendSuccess(res, data, 'Order updated');
});

export const recordDelay = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.recordOrderDelay(String(req.params.id), req.admin!.id, req.body);
  sendSuccess(res, data, 'Order delay recorded');
});
