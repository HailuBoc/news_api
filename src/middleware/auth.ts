import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
  userId?: string;
  userRole?: 'AUTHOR' | 'READER';
}

export const authenticate = (req: AuthRequest, res: Response, next: NextFunction): void => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        Success: false,
        Message: 'Access denied. No token provided.',
        Object: null,
        Errors: ['Missing or invalid authorization header'],
      });
      return;
    }

    const token = authHeader.substring(7);
    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
      res.status(500).json({
        Success: false,
        Message: 'Server configuration error',
        Object: null,
        Errors: ['JWT secret not configured'],
      });
      return;
    }

    const decoded = jwt.verify(token, jwtSecret) as { sub: string; role: string };
    
    req.userId = decoded.sub;
    req.userRole = decoded.role as 'AUTHOR' | 'READER';
    
    next();
  } catch (error) {
    res.status(401).json({
      Success: false,
      Message: 'Invalid token',
      Object: null,
      Errors: ['Token verification failed'],
    });
  }
};

export const authorize = (...allowedRoles: ('AUTHOR' | 'READER')[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.userId || !req.userRole) {
      res.status(401).json({
        Success: false,
        Message: 'Authentication required',
        Object: null,
        Errors: ['User not authenticated'],
      });
      return;
    }

    if (!allowedRoles.includes(req.userRole)) {
      res.status(403).json({
        Success: false,
        Message: 'Access denied. Insufficient permissions.',
        Object: null,
        Errors: [`Required role: ${allowedRoles.join(' or ')}`],
      });
      return;
    }

    next();
  };
};

export const authorOnly = authorize('AUTHOR');
