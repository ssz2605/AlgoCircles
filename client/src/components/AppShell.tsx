import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { Home, LogOut } from 'lucide-react';
import { useEffect, useState } from 'react';
import Logo from './Logo';
import { Avatar, cx } from './ui';
import { useAuth } from '../lib/auth';
import { api } from '../lib/api';
import type { CircleCard } from '../lib/types';

export default function AppShell() {
  const { user, logout } = useAuth();
  const [circles, setCircles] = useState<CircleCard[]>([]);
  const loc = useLocation();
  useEffect(() => {
    api<{ circles: CircleCard[] }>('/circles').then((r) => setCircles(r.circles.filter((c) => c.myStatus === 'approved'))).catch(() => {});
  }, [loc.pathname]);

  const item = ({ isActive }: { isActive: boolean }) =>
    cx('flex items-center gap-2.5 h-9 px-2.5 rounded-lg text-sm transition-colors', isActive ? 'bg-white/[0.06] text-chalk' : 'text-dim hover:text-chalk hover:bg-white/[0.03]');

  return (
    <div className="min-h-dvh lg:pl-60">
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-60 flex-col border-r border-line px-3 py-5">
        <div className="px-2.5 mb-8"><Logo to="/app" /></div>
        <nav className="space-y-0.5" aria-label="Main">
          <NavLink to="/app" end className={item}><Home className="size-4" /> Home</NavLink>
        </nav>
        <div className="label px-2.5 mt-8 mb-2">Circles</div>
        <nav className="space-y-0.5 overflow-y-auto" aria-label="Circles">
          {circles.map((c) => (
            <NavLink key={c.id} to={`/circles/${c.id}`} className={item}>
              <span className="size-4 rounded-[5px] border border-line-strong flex items-center justify-center font-mono text-[9px] text-dim">{c.name[0]}</span>
              <span className="truncate">{c.name}</span>
            </NavLink>
          ))}
          {!circles.length && <p className="px-2.5 text-xs text-faint">No circles yet</p>}
        </nav>
        <div className="mt-auto flex items-center gap-2.5 px-2.5 pt-4 border-t border-line">
          <Avatar name={user!.name} color={user!.avatarColor} size={28} />
          <div className="min-w-0 flex-1">
            <div className="text-sm truncate">{user!.name}</div>
            <div className="text-xs text-faint truncate">{user!.email}</div>
          </div>
          <button onClick={logout} className="p-1.5 rounded-md text-dim hover:text-chalk hover:bg-white/5 cursor-pointer" aria-label="Log out"><LogOut className="size-4" /></button>
        </div>
      </aside>

      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between h-14 px-4 border-b border-line bg-ink/90 backdrop-blur">
        <Logo to="/app" />
        <div className="flex items-center gap-1">
          <NavLink to="/app" className="p-2 text-dim hover:text-chalk" aria-label="Home"><Home className="size-5" /></NavLink>
          <button onClick={logout} className="p-2 text-dim hover:text-chalk cursor-pointer" aria-label="Log out"><LogOut className="size-5" /></button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 sm:px-8 py-8 sm:py-12">
        <Outlet />
      </main>
    </div>
  );
}
