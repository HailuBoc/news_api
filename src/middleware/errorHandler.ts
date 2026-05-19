import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { errorResponse } from '../utils/response';

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  console.error('Error:', err);

  // Zod validation errors
  if (err instanceof ZodError) {
    const errors = err.errors.map(e => e.message);
    res.status(400).json(errorResponse('Validation failed', errors));
    return;
  }

  // Prisma errors
  if (err.name === 'PrismaClientKnownRequestError') {
    res.status(400).json(errorResponse('Database error', ['Operation failed due to database constraint']));
    return;
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    res.status(401).json(errorResponse('Invalid token', ['Token verification failed']));
    return;
  }

  if (err.name === 'TokenExpiredError') {
    res.status(401).json(errorResponse('Token expired', ['Please login again']));
    return;
  }

  // Generic error
  const isDevelopment = process.env.NODE_ENV === 'development';
  res.status(500).json(
    errorResponse(
      'Internal server error',
      isDevelopment ? [err.message] : ['An unexpected error occurred']
    )
  );
};

export const notFoundHandler = (req: Request, res: Response): void => {
  res.status(404).json(errorResponse('Route not found', [`Cannot ${req.method} ${req.path}`]));
};
