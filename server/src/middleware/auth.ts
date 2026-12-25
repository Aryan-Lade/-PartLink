import type { NextFunction, Request, Response } from 'express';
import type { UserDTO } from '@partlink/shared';
import { getUserByToken } from '../services/auth';

export interface AuthenticatedRequest extends Request {
  user?: UserDTO;
}

export function extractBearer(authHeader?: string): string {
  if (!authHeader) return '';
  const [scheme, token] = authHeader.split(' ');
  if (scheme?.toLowerCase() !== 'bearer' || !token) return '';
  return token.trim();
}

export async function attachUser(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const token = extractBearer(req.headers.authorization);
    if (token) {
      req.user = (await getUserByToken(token)) ?? undefined;
    }
    next();
  } catch (err) {
    next(err);
  }
}

export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      const token = extractBearer(req.headers.authorization);
      req.user = (await getUserByToken(token)) ?? undefined;
    }
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required. Please sign in.' });
      return;
    }
    next();
  } catch (err) {
    next(err);
  }
}

export function requireRole(role: 'BUYER' | 'SELLER') {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    await requireAuth(req, res, () => {
      if (!req.user) return;
      if (req.user.role !== role) {
        const label = role === 'BUYER' ? 'Buyer' : 'Seller';
        res.status(403).json({
          error: `Access denied. Only ${label} accounts can perform this action.`,
        });
        return;
      }
      if (role === 'SELLER' && !req.user.sellerId) {
        res.status(403).json({ error: 'Seller profile is not linked to this account.' });
        return;
      }
      next();
    });
  };
}
