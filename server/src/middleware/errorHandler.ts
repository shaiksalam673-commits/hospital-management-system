import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/errors';
import logger from '../config/logger';

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // If headers already sent, delegate to the default Express error handler
  if (res.headersSent) {
    return next(err);
  }

  // 1. Zod Validation Error handling
  if (err instanceof ZodError) {
    logger.warn('Validation error: %o', err.errors);
    res.status(400).json({
      status: 'fail',
      message: 'Validation failed',
      errors: err.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      })),
    });
    return;
  }

  // 2. Custom Application Error
  if (err instanceof AppError) {
    logger.warn(`AppError: ${err.message} (${err.statusCode})`);
    res.status(err.statusCode).json({
      status: err.statusCode >= 500 ? 'error' : 'fail',
      message: err.message,
    });
    return;
  }

  // 3. Prisma unique constraint error
  if (err.name === 'PrismaClientKnownRequestError' && (err as any).code === 'P2002') {
    logger.warn(`Prisma Unique Constraint Violation: ${err.message}`);
    res.status(400).json({
      status: 'fail',
      message: 'A record with this field already exists.',
    });
    return;
  }

  // 4. Fallback: Unexpected Server Error
  logger.error('Unhandled internal error: %O', err);
  res.status(500).json({
    status: 'error',
    message: process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message,
  });
};
