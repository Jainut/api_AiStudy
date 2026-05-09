import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { GeminiService } from './geminiService.js';
const geminiService = new GeminiService();
export class ChatService {
    async list(userId) {
        return prisma.chat.findMany({
            where: { userId },
            orderBy: { updatedAt: 'desc' },
            include: { messages: { orderBy: { createdAt: 'asc' }, take: 1 } },
        });
    }
    async create(userId, title = 'Nova conversa') {
        return prisma.chat.create({ data: { userId, title } });
    }
    async get(chatId, userId) {
        const chat = await prisma.chat.findFirst({
            where: { id: chatId, userId },
            include: {
                messages: { orderBy: { createdAt: 'asc' } },
                files: { orderBy: { createdAt: 'desc' } },
                documents: { orderBy: { createdAt: 'desc' } },
            },
        });
        if (!chat)
            throw new AppError(404, 'Conversa não encontrada');
        return chat;
    }
    async remove(chatId, userId) {
        await this.get(chatId, userId);
        await prisma.chat.delete({ where: { id: chatId } });
    }
    async sendMessage(chatId, userId, content, fileIds = []) {
        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user)
            throw new AppError(404, 'Usuário não encontrado');
        if (user.plan === 'FREE' && user.monthlyUsage >= Number(env.MAX_FREE_MESSAGES_PER_MONTH)) {
            throw new AppError(402, 'Limite mensal de mensagens atingido');
        }
        const chat = await this.get(chatId, userId);
        const files = await prisma.file.findMany({
            where: {
                id: { in: fileIds },
                userId,
            },
        });
        const normalizedContent = content.trim() ||
            'Analise os arquivos anexados e responda com base no conteudo deles. Se for uma atividade, resolva e explique passo a passo.';
        const fileContext = files
            .map((file) => `Arquivo: ${file.originalName}\n${file.extractedText ?? ''}`)
            .join('\n\n');
        const userMessage = await prisma.message.create({
            data: { chatId, role: 'USER', content: normalizedContent },
        });
        const { content: assistantContent, aiFailed } = await this.generateAssistantContent(chat.messages, normalizedContent, fileContext);
        const assistantMessage = await prisma.message.create({
            data: { chatId, role: 'ASSISTANT', content: assistantContent },
        });
        if (chat.title === 'Nova conversa' && !aiFailed) {
            try {
                const title = await geminiService.generateTitle(normalizedContent);
                await prisma.chat.update({ where: { id: chatId }, data: { title } });
            }
            catch {
                await prisma.chat.update({
                    where: { id: chatId },
                    data: { title: normalizedContent.slice(0, 60) || 'Nova conversa' },
                });
            }
        }
        if (!aiFailed) {
            await prisma.user.update({
                where: { id: userId },
                data: { monthlyUsage: { increment: 1 }, credits: { decrement: 1 } },
            });
        }
        return { userMessage, assistantMessage };
    }
    async generateAssistantContent(messages, content, fileContext) {
        try {
            return {
                content: await geminiService.generateChatResponse(messages, content, fileContext),
                aiFailed: false,
            };
        }
        catch (error) {
            console.error('Gemini chat response failed', error);
            const message = error instanceof Error ? error.message : '';
            const isQuota = message.includes('429') || message.includes('Too Many Requests');
            return {
                aiFailed: true,
                content: isQuota
                    ? [
                        'Nao consegui chamar a IA agora porque a chave Gemini atingiu o limite gratuito de requisicoes.',
                        '',
                        'O que fazer:',
                        '- aguarde a janela de limite liberar e tente de novo;',
                        '- ou use outra `GEMINI_API_KEY`;',
                        '- ou ative billing/aumente a cota no Google AI Studio.',
                        '',
                        'Sua mensagem foi salva na conversa, entao voce pode reenviar quando a cota voltar.',
                    ].join('\n')
                    : [
                        'Nao consegui gerar a resposta da IA agora por uma falha temporaria na integracao.',
                        '',
                        'Tente enviar novamente em alguns instantes. Sua mensagem foi salva na conversa.',
                    ].join('\n'),
            };
        }
    }
}
