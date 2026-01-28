import { Router } from 'express';
import { z } from 'zod';
import * as AuthService from '../services/auth.service.js';
import { authenticate } from '../middleware/auth.js';
import { sendSuccess } from '../lib/response.js';

const router = Router();

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(1),
  organizationName: z.string().min(1),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

const resetPasswordSchema = z.object({
  token: z.string().min(1),
  newPassword: z.string().min(8),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8),
});

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const data = registerSchema.parse(req.body);
    const result = await AuthService.register(data);
    sendSuccess(res, result, 201);
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const data = loginSchema.parse(req.body);
    const result = await AuthService.login(data);
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
});

// GET /api/auth/me
router.get('/me', authenticate, async (req, res, next) => {
  try {
    const result = await AuthService.getCurrentUser(req.user!.id);
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res, next) => {
  try {
    const data = forgotPasswordSchema.parse(req.body);
    await AuthService.forgotPassword(data);
    sendSuccess(res, { message: 'If the email exists, a reset link has been sent' });
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/reset-password
router.post('/reset-password', async (req, res, next) => {
  try {
    const data = resetPasswordSchema.parse(req.body);
    await AuthService.resetPassword(data);
    sendSuccess(res, { message: 'Password has been reset successfully' });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/auth/change-password
router.patch('/change-password', authenticate, async (req, res, next) => {
  try {
    const data = changePasswordSchema.parse(req.body);
    await AuthService.changePassword({
      userId: req.user!.id,
      currentPassword: data.currentPassword,
      newPassword: data.newPassword,
    });
    sendSuccess(res, { message: 'Password changed successfully' });
  } catch (error) {
    next(error);
  }
});

// GET /api/auth/verify-token
router.get('/verify-token', authenticate, async (req, res, next) => {
  try {
    const token = req.headers.authorization!.substring(7);
    const result = await AuthService.verifyToken(token);
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/auth/logout
router.delete('/logout', authenticate, async (req, res, next) => {
  try {
    sendSuccess(res, { message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
