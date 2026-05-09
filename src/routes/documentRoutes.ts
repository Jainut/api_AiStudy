import { Router } from 'express';
import { z } from 'zod';
import { DocumentController } from '../controllers/documentController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const controller = new DocumentController();
export const documentRoutes = Router();

documentRoutes.use(authMiddleware);
documentRoutes.post(
  '/',
  validate(
    z.object({
      body: z.object({
        chatId: z.string().optional(),
        type: z.enum(['summary', 'report', 'answer', 'custom']),
        title: z.string().min(2),
        source: z.string().default(''),
      }),
    }),
  ),
  asyncHandler(controller.create),
);
documentRoutes.get('/:id/export/pdf', asyncHandler(controller.exportPdf));
documentRoutes.get('/:id/export/docx', asyncHandler(controller.exportDocx));
