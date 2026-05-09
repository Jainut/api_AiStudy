import type { Request, Response } from 'express';
import { ChatService } from '../services/chatService.js';

const chatService = new ChatService();

export class ChatController {
  async list(req: Request, res: Response) {
    const chats = await chatService.list(req.user!.id);
    res.json({ chats });
  }

  async create(req: Request, res: Response) {
    const chat = await chatService.create(req.user!.id, req.body.title);
    res.status(201).json({ chat });
  }

  async get(req: Request, res: Response) {
    const chat = await chatService.get(String(req.params.id), req.user!.id);
    res.json({ chat });
  }

  async remove(req: Request, res: Response) {
    await chatService.remove(String(req.params.id), req.user!.id);
    res.status(204).send();
  }

  async sendMessage(req: Request, res: Response) {
    const data = await chatService.sendMessage(
      String(req.params.id),
      req.user!.id,
      req.body.content,
      req.body.fileIds,
    );
    res.status(201).json(data);
  }
}
