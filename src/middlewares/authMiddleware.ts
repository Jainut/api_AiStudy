import type { NextFunction, Request, Response } from 'express';
import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/AppError.js';
import { verifyToken } from '../utils/jwt.js';

export async function authMiddleware(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;

  if (!header?.startsWith('Bearer ')) {
    throw new AppError(401, 'Token não informado');
  }

  const token = header.replace('Bearer ', '');
  const payload = verifyToken(token);

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: {
      id: true,
      email: true,
      name: true,
      plan: true,
      credits: true,
      monthlyLimit: true,
      monthlyUsage: true,
    },
  });

  if (!user) {
    throw new AppError(401, 'Usuário não encontrado');
  }

  req.user = user;
  next();
}
