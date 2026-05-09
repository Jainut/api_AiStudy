import { Router } from 'express';
import { FileController } from '../controllers/fileController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { upload } from '../middlewares/uploadMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const controller = new FileController();
export const fileRoutes = Router();

fileRoutes.post('/', authMiddleware, upload.single('file'), asyncHandler(controller.upload));
