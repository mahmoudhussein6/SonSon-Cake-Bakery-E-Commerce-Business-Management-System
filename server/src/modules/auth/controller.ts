import type { Request, Response } from 'express';
import { isProduction } from '../../config/env.js';
import { AUTH_COOKIE_NAME } from '../../middlewares/auth.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import * as authService from './service.js';

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { token, admin } = await authService.loginAdmin(req.body);

  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });

  sendSuccess(res, { admin }, 'Login successful');
});

export const logout = asyncHandler(async (_req: Request, res: Response) => {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    path: '/',
  });
  sendSuccess(res, null, 'Logged out successfully');
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  const profile = await authService.getAdminProfile(req.admin!.id);
  sendSuccess(res, { admin: profile });
});

export const changePassword = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.changeAdminPassword(req.admin!.id, req.body);
  sendSuccess(res, result, 'Password updated successfully');
});
