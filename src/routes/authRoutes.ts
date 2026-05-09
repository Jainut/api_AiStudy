import { Router } from 'express';
import { z } from 'zod';
import { AuthController } from '../controllers/authController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const controller = new AuthController();
export const authRoutes = Router();

authRoutes.post(
  '/register',
  validate(
    z.object({
      body: z.object({
        name: z.string().min(2),
        email: z.string().email(),
        password: z.string().min(8),
      }),
    }),
  ),
  asyncHandler(controller.register),
);

authRoutes.post(
  '/login',
  validate(
    z.object({
      body: z.object({
        email: z.string().email(),
        password: z.string().min(8),
      }),
    }),
  ),
  asyncHandler(controller.login),
);

authRoutes.get('/me', authMiddleware, asyncHandler(controller.me));
