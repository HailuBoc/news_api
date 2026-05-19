import rateLimit from 'express-rate-limit';
import { errorResponse } from '../utils/response';

// General rate limiter for all endpoints
export const generalRateLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15 minutes by default
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'), // 100 requests per window
  message: {
    Success: false,
    Message: 'Too many requests from this IP, please try again later.',
    Object: null,
    Errors: ['Rate limit exceeded'],
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Stricter rate limiter for article view tracking to prevent spam
export const articleViewRateLimiter = rateLimit({
  windowMs: 60000, // 1 minute
  max: 30, // 30 article views per minute per IP
  message: {
    Success: false,
    Message: 'Too many article views, please slow down.',
    Object: null,
    Errors: ['Article view rate limit exceeded'],
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // Skip rate limiting for authenticated users
    return !!(req as any).userId;
  },
});

// Rate limiter for authentication endpoints
export const authRateLimiter = rateLimit({
  windowMs: 900000, // 15 minutes
  max: 5, // 5 auth attempts per 15 minutes
  message: {
    Success: false,
    Message: 'Too many authentication attempts, please try again later.',
    Object: null,
    Errors: ['Authentication rate limit exceeded'],
  },
  standardHeaders: true,
  legacyHeaders: false,
});
