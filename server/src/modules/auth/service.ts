import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { AppError } from '../../utils/AppError.js';
import { AdminModel } from './model.js';
import type { ChangePasswordInput, LoginInput } from './types.js';

export const loginAdmin = async (input: LoginInput) => {
  const admin = await AdminModel.findOne({ email: input.email.toLowerCase().trim() });
  if (!admin || !admin.isActive) {
    throw new AppError('Invalid email or password', 401);
  }

  const isMatch = await bcrypt.compare(input.password, admin.passwordHash);
  if (!isMatch) {
    throw new AppError('Invalid email or password', 401);
  }

  admin.lastLoginAt = new Date();
  await admin.save();

  const token = jwt.sign(
    { sub: admin._id.toString(), role: admin.role },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] }
  );

  return {
    token,
    admin: {
      id: admin._id.toString(),
      name: admin.name,
      email: admin.email,
      role: admin.role,
      permissions: admin.permissions,
      lastLoginAt: admin.lastLoginAt,
    },
  };
};

export const getAdminProfile = async (adminId: string) => {
  const admin = await AdminModel.findById(adminId).select('-passwordHash');
  if (!admin) {
    throw new AppError('Admin not found', 404);
  }
  return {
    id: admin._id.toString(),
    name: admin.name,
    email: admin.email,
    role: admin.role,
    permissions: admin.permissions,
    lastLoginAt: admin.lastLoginAt,
  };
};

export const changeAdminPassword = async (adminId: string, input: ChangePasswordInput) => {
  const admin = await AdminModel.findById(adminId);
  if (!admin) {
    throw new AppError('Admin not found', 404);
  }
  const isMatch = await bcrypt.compare(input.currentPassword, admin.passwordHash);
  if (!isMatch) {
    throw new AppError('Current password is incorrect', 400);
  }
  admin.passwordHash = await bcrypt.hash(input.newPassword, 12);
  await admin.save();
  return { updated: true };
};
