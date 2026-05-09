import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/AppError.js';

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    res.status(400).json({
      message: 'Dados inválidos',
      issues: error.flatten(),
    });
    return;
  }

  const statusCode = error instanceof AppError ? error.statusCode : 500;
  const message = error instanceof Error ? error.message : 'Erro interno do servidor';

  if (statusCode === 500) {
    console.error(error);
  }

  res.status(statusCode).json({
    message: statusCode === 500 ? 'Erro interno do servidor' : message,
  });
};
