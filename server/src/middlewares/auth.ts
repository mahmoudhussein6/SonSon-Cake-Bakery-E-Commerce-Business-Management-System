import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AdminModel } from '../modules/auth/model.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const AUTH_COOKIE_NAME = 'sonson_admin_token';

interface JwtPayload {
  sub: string;
  role: string;
}

export const protectAdmin: RequestHandler = asyncHandler(async (req, _res, next) => {
  let token: string | undefined = req.cookies?.[AUTH_COOKIE_NAME];

  if (!token && req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    throw new AppError('Authentication required', 401);
  }

  let decoded: JwtPayload;
  try {
    decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload;
  } catch {
    throw new AppError('Invalid or expired session', 401);
  }

  const admin = await AdminModel.findById(decoded.sub).select('-passwordHash');
  if (!admin || !admin.isActive) {
    throw new AppError('Admin account not found or inactive', 401);
  }

  req.admin = {
    id: admin._id.toString(),
    email: admin.email,
    name: admin.name,
    role: admin.role,
    permissions: admin.permissions,
  };

  next();
});
