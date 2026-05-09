import type { Request, Response } from 'express';
import { AuthService } from '../services/authService.js';

const authService = new AuthService();

export class AuthController {
  async register(req: Request, res: Response) {
    const data = await authService.register(req.body);
    res.status(201).json(data);
  }

  async login(req: Request, res: Response) {
    const data = await authService.login(req.body.email, req.body.password);
    res.json(data);
  }

  async me(req: Request, res: Response) {
    res.json({ user: req.user });
  }
}
