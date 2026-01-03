import { Request, Response, NextFunction } from 'express';
import { verifyToken, extractTokenFromHeader, JWTPayload } from '../lib/auth/jwt';

/**
 * Extend Express Request to include user
 */
export interface AuthRequest extends Request {
  user?: JWTPayload;
}

/**
 * Authentication middleware
 * Verifies JWT token and attaches user to request
 */
export function authMiddleware(req: AuthRequest, res: Response, next: NextFunction): void {
  try {
    // Extract token from Authorization header
    const authHeader = req.headers.authorization;
    const token = extractTokenFromHeader(authHeader);

    if (!token) {
      res.status(401).json({
        error: 'Authentication required',
        message: 'No token provided'
      });
      return;
    }

    // Verify token
    try {
      const decoded = verifyToken(token);
      req.user = decoded;
      next();
    } catch (error: any) {
      res.status(401).json({
        error: 'Authentication failed',
        message: error.message
      });
      return;
    }
  } catch (error) {
    res.status(500).json({
      error: 'Internal server error',
      message: 'Authentication check failed'
    });
    return;
  }
}

/**
 * Optional authentication middleware
 * Attaches user if token is valid, but doesn't fail if not present
 */
export function optionalAuthMiddleware(req: AuthRequest, res: Response, next: NextFunction): void {
  try {
    const authHeader = req.headers.authorization;
    const token = extractTokenFromHeader(authHeader);

    if (token) {
      try {
        const decoded = verifyToken(token);
        req.user = decoded;
      } catch {
        // Token is invalid, but we don't fail - just continue without user
      }
    }

    next();
  } catch (error) {
    next();
  }
}
