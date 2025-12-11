import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
  userId?: string;
}

export const authenticate = (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      return res.status(401).json({ error: 'Authentication required', details: 'No authorization header' });
    }

    const token = authHeader.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'Authentication required', details: 'No token provided' });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      console.error('JWT_SECRET is not configured in environment variables');
      return res.status(500).json({ error: 'Server configuration error', details: 'JWT_SECRET not configured' });
    }

    try {
      const decoded = jwt.verify(token, secret) as { userId: string };
      req.userId = decoded.userId;
      next();
    } catch (jwtError: any) {
      // Provide more specific error messages
      if (jwtError.name === 'TokenExpiredError') {
        return res.status(401).json({ error: 'Token expired', details: 'Please login again' });
      }
      if (jwtError.name === 'JsonWebTokenError') {
        return res.status(401).json({ error: 'Invalid token', details: jwtError.message });
      }
      if (jwtError.name === 'NotBeforeError') {
        return res.status(401).json({ error: 'Token not active', details: jwtError.message });
      }
      return res.status(401).json({ error: 'Token verification failed', details: jwtError.message });
    }
  } catch (error: any) {
    console.error('Authentication error:', error);
    return res.status(500).json({ error: 'Authentication error', details: error.message });
  }
};

