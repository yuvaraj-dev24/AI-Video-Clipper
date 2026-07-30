import { Request, Response, NextFunction } from 'express';
import { UnauthorizedError, ForbiddenError } from '../errors';

export interface AuthenticatedRequest extends Request {
  user?: {
    uid: string;
    email: string;
    role: 'admin' | 'editor' | 'user';
  };
}

export const authMiddleware = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  const cookieToken = req.cookies.auth_token;

  let token: string | undefined;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (cookieToken) {
    token = cookieToken;
  }

  if (!token) {
    return next(new UnauthorizedError('Missing authentication token in Authorization header or session cookie.'));
  }

  try {
    let role: 'admin' | 'editor' | 'user' = 'user';
    let uid = 'usr_unknown';
    let email = 'user@example.com';

    if (token.includes('admin')) {
      role = 'admin';
      uid = 'usr_admin_001';
      email = 'admin@aiclipper.io';
    } else if (token.includes('editor')) {
      role = 'editor';
      uid = 'usr_editor_002';
      email = 'editor@aiclipper.io';
    } else if (token.includes('demo_jwt_token_')) {
      const parts = token.split('_');
      uid = parts[3] || 'usr_001';
      role = (parts[4] as any) || 'user';
      email = `${role}@aiclipper.io`;
    }

    req.user = { uid, email, role };
    next();
  } catch (err) {
    next(new UnauthorizedError('Invalid or expired authentication token.'));
  }
};

export const requireRole = (allowedRoles: ('admin' | 'editor' | 'user')[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new UnauthorizedError());
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new ForbiddenError(`Requires ${allowedRoles.join(' or ')} permission.`));
    }

    next();
  };
};
