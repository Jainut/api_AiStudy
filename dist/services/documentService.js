import PDFDocument from 'pdfkit';
import { Document, Packer, Paragraph, TextRun } from 'docx';
import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/AppError.js';
import { GeminiService } from './geminiService.js';
const geminiService = new GeminiService();
export class DocumentService {
    async create(userId, chatId, type, title, source) {
        const finalSource = source.trim() || (await this.buildSourceFromChat(userId, chatId));
        if (finalSource.trim().length < 10) {
            throw new AppError(400, 'Conversa sem conteudo suficiente para gerar documento');
        }
        const content = await geminiService.generateDocument(type, finalSource);
        return prisma.generatedDocument.create({
            data: {
                title,
                type: type.toUpperCase(),
                content,
                userId,
                chatId,
            },
        });
    }
    async buildSourceFromChat(userId, chatId) {
        if (!chatId)
            return '';
        const chat = await prisma.chat.findFirst({
            where: { id: chatId, userId },
            include: {
                messages: { orderBy: { createdAt: 'asc' } },
                files: { orderBy: { createdAt: 'asc' } },
            },
        });
        if (!chat)
            throw new AppError(404, 'Conversa nao encontrada');
        const messages = chat.messages
            .map((message) => `${message.role}: ${message.content}`)
            .join('\n\n');
        const files = chat.files
            .map((file) => `Arquivo: ${file.originalName}\n${file.extractedText ?? ''}`)
            .join('\n\n');
        return [messages, files].filter(Boolean).join('\n\n');
    }
    async get(id, userId) {
        const document = await prisma.generatedDocument.findFirst({ where: { id, userId } });
        if (!document)
            throw new AppError(404, 'Documento não encontrado');
        return document;
    }
    async toPdf(id, userId) {
        const document = await this.get(id, userId);
        const pdf = new PDFDocument({ margin: 48 });
        const chunks = [];
        pdf.on('data', (chunk) => chunks.push(chunk));
        pdf.fontSize(18).text(document.title, { underline: true });
        pdf.moveDown();
        pdf.fontSize(11).text(document.content, { align: 'left' });
        pdf.end();
        return new Promise((resolve) => {
            pdf.on('end', () => resolve(Buffer.concat(chunks)));
        });
    }
    async toDocx(id, userId) {
        const document = await this.get(id, userId);
        const doc = new Document({
            sections: [
                {
                    children: [
                        new Paragraph({
                            children: [new TextRun({ text: document.title, bold: true, size: 32 })],
                        }),
                        ...document.content.split('\n').map((line) => new Paragraph(line)),
                    ],
                },
            ],
        });
        return Packer.toBuffer(doc);
    }
}
