import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from '../config/env.js';

type ChatMessage = {
  role: 'USER' | 'ASSISTANT' | 'SYSTEM';
  content: string;
};

const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

export class GeminiService {
  async analyzeImage(file: { buffer: Buffer; mimetype: string; originalname: string }) {
    const prompt = [
      'Analise esta imagem enviada por um estudante.',
      'Se houver texto, enunciado, tabela, grafico, exercicio, questao ou atividade, transcreva o conteudo com fidelidade.',
      'Depois, descreva os elementos visuais relevantes e indique o que provavelmente o usuario quer resolver.',
      'Responda em portugues e organize em markdown.',
      `Nome do arquivo: ${file.originalname}`,
    ].join('\n');

    const result = await model.generateContent([
      { text: prompt },
      {
        inlineData: {
          data: file.buffer.toString('base64'),
          mimeType: file.mimetype,
        },
      },
    ]);

    return result.response.text();
  }

  async generateChatResponse(messages: ChatMessage[], userPrompt: string, fileContext?: string) {
    const history = messages.slice(-20).map((message) => ({
      role: message.role === 'ASSISTANT' ? 'model' : 'user',
      parts: [{ text: message.content }],
    }));

    const systemPrompt = [
      'Você é um assistente de estudos acadêmicos.',
      'Ajude o usuário a entender, resolver e aprender, sem apenas entregar respostas rasas.',
      'Use markdown quando for útil, organize passos e destaque fórmulas ou código.',
      'Se houver conteúdo de arquivo, priorize esse contexto.',
    ].join('\n');

    const prompt = [
      systemPrompt,
      fileContext ? `\nConteúdo extraído dos arquivos:\n${fileContext}` : '',
      `\nMensagem do usuário:\n${userPrompt}`,
    ].join('\n');

    const chat = model.startChat({ history });
    const result = await chat.sendMessage(prompt);
    return result.response.text();
  }

  async generateTitle(firstMessage: string) {
    const result = await model.generateContent(
      `Crie um título curto, em português, com no máximo 6 palavras, para esta conversa: ${firstMessage}`,
    );
    return result.response.text().replace(/["#]/g, '').trim().slice(0, 80) || 'Nova conversa';
  }

  async generateDocument(type: string, content: string) {
    const result = await model.generateContent(
      `Gere um documento do tipo ${type}, em português, bem formatado em markdown, baseado neste conteúdo:\n${content}`,
    );
    return result.response.text();
  }
}
