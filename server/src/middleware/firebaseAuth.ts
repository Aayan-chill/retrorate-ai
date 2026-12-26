import { Request, Response, NextFunction } from 'express';
import admin from 'firebase-admin';

// Optional auth: if Authorization header present as Bearer <idToken>, verify and attach uid
export async function optionalAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = (req.headers.authorization || '') as string;
    const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;
    if (!token) return next();
    const decoded = await admin.auth().verifyIdToken(token);
    (req as any).uid = decoded.uid;
    return next();
  } catch (e) {
    // If token invalid, don't block the request — treat as unauthenticated
    console.warn('optionalAuth: token verification failed:', (e as Error).message);
    return next();
  }
}

// Require auth: denies request when no valid token
export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = (req.headers.authorization || '') as string;
    const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;
    if (!token) return res.status(401).json({ error: 'Authentication required' });
    const decoded = await admin.auth().verifyIdToken(token);
    (req as any).uid = decoded.uid;
    return next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

export default { optionalAuth, requireAuth };
