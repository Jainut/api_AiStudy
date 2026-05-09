import type { Request, Response } from 'express';
import { AppError } from '../utils/AppError.js';
import { FileService } from '../services/fileService.js';

const fileService = new FileService();

export class FileController {
  async upload(req: Request, res: Response) {
    if (!req.file) throw new AppError(400, 'Arquivo não enviado');
    const file = await fileService.uploadAndProcess(req.file, req.user!.id, req.body.chatId);
    res.status(201).json({ file });
  }
}
