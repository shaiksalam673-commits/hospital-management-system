import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken, TokenPayload } from '../auth/authUtils';
import { UnauthorizedError, ForbiddenError } from '../utils/errors';
import logger from '../config/logger';

// Type extension interface
interface AuthenticatedRequest extends Request {
  user?: TokenPayload;
}

export const requireAuth = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError('Access token is missing');
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyAccessToken(token);
    
    req.user = decoded;
    next();
  } catch (error: any) {
    logger.warn(`Authentication check failed: ${error.message}`);
    next(new UnauthorizedError('Invalid or expired access token'));
  }
};

export const requireRole = (allowedRoles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new UnauthorizedError('User authentication required'));
    }

    const hasRole = allowedRoles.includes(req.user.role);
    if (!hasRole) {
      logger.warn(`Access denied for user ${req.user.email} with role ${req.user.role}. Required: ${allowedRoles}`);
      return next(new ForbiddenError('You do not have permission to access this resource'));
    }

    next();
  };
};
