import { Readable } from 'node:stream';
import mammoth from 'mammoth';
import pdf from 'pdf-parse';
import { cloudinary } from '../config/cloudinary.js';
import { prisma } from '../config/prisma.js';
import { GeminiService } from './geminiService.js';

const geminiService = new GeminiService();

export class FileService {
  async uploadAndProcess(file: Express.Multer.File, userId: string, chatId?: string) {
    const uploaded = await this.uploadToCloudinary(file);
    const dbFile = await prisma.file.create({
      data: {
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        url: uploaded.secure_url,
        providerKey: uploaded.public_id,
        userId,
        chatId,
      },
    });

    try {
      const extractedText = await this.extractText(file);
      return prisma.file.update({
        where: { id: dbFile.id },
        data: { extractedText, status: 'PROCESSED' },
      });
    } catch (error) {
      console.error('File processing failed', error);
      return prisma.file.update({
        where: { id: dbFile.id },
        data: { status: 'FAILED' },
      });
    }
  }

  private uploadToCloudinary(file: Express.Multer.File) {
    return new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { resource_type: 'auto', folder: 'ai-study-assistant' },
        (error, result) => {
          if (error || !result) reject(error);
          else resolve({ secure_url: result.secure_url, public_id: result.public_id });
        },
      );

      Readable.from(file.buffer).pipe(stream);
    });
  }

  private async extractText(file: Express.Multer.File) {
    if (file.mimetype === 'application/pdf') {
      const data = await pdf(file.buffer);
      return data.text;
    }

    if (file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      const data = await mammoth.extractRawText({ buffer: file.buffer });
      return data.value;
    }

    if (file.mimetype === 'text/plain') {
      return file.buffer.toString('utf-8');
    }

    if (file.mimetype.startsWith('image/')) {
      return geminiService.analyzeImage(file);
    }

    return `Arquivo enviado: ${file.originalname}. Nao foi possivel extrair conteudo automaticamente.`;
  }
}
