import jwt from 'jsonwebtoken';
import { config } from '../config.js';

/**
 * Auth boundary. Routes only call issueToken/verifyToken, so another provider (OAuth, OIDC)
 * can replace LocalJwtIdentity without touching them.
 */
export interface IdentityProvider {
  issueToken(userId: string): string;
  verifyToken(token: string): { userId: string } | null;
}

const LocalJwtIdentity: IdentityProvider = {
  issueToken: (userId) => jwt.sign({ sub: userId }, config.jwtSecret, { expiresIn: '7d' }),
  verifyToken: (token) => {
    try {
      const p = jwt.verify(token, config.jwtSecret);
      return typeof p === 'object' && p.sub ? { userId: String(p.sub) } : null;
    } catch {
      return null;
    }
  },
};

export const identity: IdentityProvider = LocalJwtIdentity;
