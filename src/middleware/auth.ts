import { Request, Response, NextFunction } from 'express';
import { getCollections } from '../db/index.js';
import { verifyAuthToken } from '../lib/auth.js';

export interface DbUser {
  id: number;
  uid: string;
  email: string;
  name: string;
  phone: string;
  city?: string;
  role: 'customer' | 'professional' | 'admin';
  preferredLanguage: 'en' | 'hi';
  isActive: boolean;
}

export interface AuthRequest extends Request {
  dbUser?: DbUser;
}

function extractToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }
  const cookieHeader = req.headers.cookie;
  if (cookieHeader) {
    const cookies = cookieHeader.split(';');
    for (const item of cookies) {
      const idx = item.indexOf('=');
      if (idx > -1) {
        const key = item.slice(0, idx).trim();
        const val = item.slice(idx + 1).trim();
        if (key === 'ourhelps_token' && val) {
          return decodeURIComponent(val);
        }
      }
    }
  }
  return null;
}

function sanitizeUser(doc: {
  id: number;
  uid: string;
  email: string;
  name: string;
  phone: string;
  city?: string;
  role: 'customer' | 'professional' | 'admin';
  preferredLanguage: 'en' | 'hi';
  isActive: boolean;
}): DbUser {
  return {
    id: doc.id,
    uid: doc.uid,
    email: doc.email,
    name: doc.name,
    phone: doc.phone,
    city: doc.city || '',
    role: doc.role,
    preferredLanguage: doc.preferredLanguage,
    isActive: doc.isActive,
  };
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized: Please sign in first.' });
  }

  const decoded = verifyAuthToken(token);
  if (!decoded) {
    return res.status(401).json({ error: 'Unauthorized: Session expired or invalid.' });
  }

  try {
    const { users } = await getCollections();
    const user = await users.findOne({ id: decoded.sub });
    if (!user) {
      return res.status(401).json({ error: 'Unauthorized: Account not found.' });
    }
    if (!user.isActive) {
      return res.status(403).json({ error: 'Account is suspended. Contact support.' });
    }
    req.dbUser = sanitizeUser(user);
    next();
  } catch (error) {
    console.error('Auth verification error:', error);
    return res.status(500).json({ error: 'Authentication verification failed.' });
  }
};

export const optionalAuth = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
) => {
  const token = extractToken(req);
  if (!token) {
    return next();
  }
  const decoded = verifyAuthToken(token);
  if (!decoded) {
    return next();
  }
  try {
    const { users } = await getCollections();
    const user = await users.findOne({ id: decoded.sub });
    if (user && user.isActive) {
      req.dbUser = sanitizeUser(user);
    }
  } catch {
    // Continue unauthenticated on optional auth error
  }
  next();
};

export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  await requireAuth(req, res, async () => {
    if (!req.dbUser || req.dbUser.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden: Administrator access required.' });
    }
    next();
  });
};
