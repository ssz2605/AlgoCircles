import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { api, token } from './api';
import type { User } from './types';

interface AuthCtx {
  user: User | null; ready: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}
const Ctx = createContext<AuthCtx>(null!);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!token.get()) return setReady(true);
    api<{ user: User }>('/auth/me').then((r) => setUser(r.user)).catch(() => token.set(null)).finally(() => setReady(true));
    const onLogout = () => setUser(null);
    window.addEventListener('algocircles:logout', onLogout);
    return () => window.removeEventListener('algocircles:logout', onLogout);
  }, []);

  const finish = (r: { token: string; user: User }) => { token.set(r.token); setUser(r.user); };
  const login = useCallback(async (email: string, password: string) => finish(await api('/auth/login', { body: { email, password } })), []);
  const signup = useCallback(async (name: string, email: string, password: string) => finish(await api('/auth/signup', { body: { name, email, password } })), []);
  const logout = useCallback(() => { token.set(null); setUser(null); }, []);

  return <Ctx.Provider value={{ user, ready, login, signup, logout }}>{children}</Ctx.Provider>;
}
export const useAuth = () => useContext(Ctx);
