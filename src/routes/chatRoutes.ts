import { Router } from 'express';
import { z } from 'zod';
import { ChatController } from '../controllers/chatController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const controller = new ChatController();
export const chatRoutes = Router();

chatRoutes.use(authMiddleware);
chatRoutes.get('/', asyncHandler(controller.list));
chatRoutes.post(
  '/',
  validate(z.object({ body: z.object({ title: z.string().optional() }) })),
  asyncHandler(controller.create),
);
chatRoutes.get('/:id', asyncHandler(controller.get));
chatRoutes.delete('/:id', asyncHandler(controller.remove));
chatRoutes.post(
  '/:id/messages',
  validate(
    z.object({
      body: z.object({
        content: z.string().default(''),
        fileIds: z.array(z.string()).default([]),
      }).refine((data) => data.content.trim().length > 0 || data.fileIds.length > 0, {
        message: 'Envie uma mensagem ou pelo menos um arquivo',
        path: ['content'],
      }),
    }),
  ),
  asyncHandler(controller.sendMessage),
);
