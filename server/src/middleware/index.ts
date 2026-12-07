import type { NextFunction, Request, Response } from 'express';
import { z, type ZodType } from 'zod';
import { isValidObjectId } from 'mongoose';
import { identity } from '../services/identity.js';
import { User } from '../models/User.js';

const lastSeenWrite = new Map<string, number>();

declare module 'express-serve-static-core' {
  interface Request {
    userId?: string;
  }
}

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace(/^Bearer /, '');
  const claims = token ? identity.verifyToken(token) : null;
  if (!claims) return next(new HttpError(401, 'Not authenticated'));
  req.userId = claims.userId;
  const now = Date.now();
  if (now - (lastSeenWrite.get(claims.userId) ?? 0) > 60_000) {
    lastSeenWrite.set(claims.userId, now);
    void User.updateOne({ _id: claims.userId }, { lastSeenAt: new Date(now) }).catch(() => {});
  }
  next();
}

type Part = 'body' | 'query' | 'params';
/** Validates and replaces req[part] with the parsed value. */
export const validate = (schemas: Partial<Record<Part, ZodType>>) => (req: Request, _res: Response, next: NextFunction) => {
  for (const [part, schema] of Object.entries(schemas) as [Part, ZodType][]) {
    const r = schema.safeParse(req[part]);
    if (!r.success) return next(new HttpError(400, r.error.issues.map((i) => `${i.path.join('.') || part}: ${i.message}`).join('; ')));
    Object.defineProperty(req, part, { value: r.data, writable: true, configurable: true });
  }
  next();
};

export const objectId = z.string().refine(isValidObjectId, 'invalid id');
export const idParams = z.object({ id: objectId });

export const asyncH =
  <T extends Request>(fn: (req: T, res: Response, next: NextFunction) => Promise<unknown>) =>
  (req: T, res: Response, next: NextFunction) =>
    fn(req, res, next).catch(next);

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
  if (err && typeof err === 'object' && 'code' in err && err.code === 11000) return res.status(409).json({ error: 'Already exists' });
  if (err && typeof err === 'object' && 'name' in err && err.name === 'MulterError') return res.status(400).json({ error: String((err as Error).message) });
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
}
