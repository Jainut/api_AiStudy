import { Router } from 'express';
import { authRoutes } from './authRoutes.js';
import { chatRoutes } from './chatRoutes.js';
import { documentRoutes } from './documentRoutes.js';
import { fileRoutes } from './fileRoutes.js';

export const routes = Router();

routes.get('/', (_req, res) =>
  res.json({
    name: 'AI Study Assistant API',
    status: 'ok',
    frontend: 'http://localhost:5173',
    health: '/api/health',
  }),
);
routes.get('/health', (_req, res) => res.json({ status: 'ok' }));
routes.use('/auth', authRoutes);
routes.use('/chats', chatRoutes);
routes.use('/files', fileRoutes);
routes.use('/documents', documentRoutes);
