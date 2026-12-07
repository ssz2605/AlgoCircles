import jwt from 'jsonwebtoken';
import { config } from '../config.js';

/**
 * Auth boundary. Swap LocalJwtIdentity for an SSO provider (e.g. platform OIDC)
 * without touching routes: they only call issueToken/verifyToken.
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
