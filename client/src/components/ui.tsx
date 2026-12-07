import { forwardRef, useEffect, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from 'react';
import { AnimatePresence, animate, motion } from 'framer-motion';
import { Loader2, X } from 'lucide-react';
import { initials, scoreTone } from '../lib/format';

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');
export { cx };

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' | 'danger'; size?: 'sm' | 'md'; loading?: boolean };
export const Button = forwardRef<HTMLButtonElement, BtnProps>(function Button({ variant = 'primary', size = 'md', loading, className, children, disabled, ...rest }, ref) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-[background,border-color,color,transform] duration-150 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none cursor-pointer whitespace-nowrap',
        size === 'sm' ? 'h-8 px-3 text-[13px]' : 'h-10 px-4 text-sm',
        variant === 'primary' && 'bg-lime text-ink hover:bg-[#d6f78a]',
        variant === 'secondary' && 'bg-panel-2 border border-line-strong text-chalk hover:border-white/25 hover:bg-white/[0.06]',
        variant === 'ghost' && 'text-dim hover:text-chalk hover:bg-white/[0.05]',
        variant === 'danger' && 'bg-coral/15 text-coral border border-coral/30 hover:bg-coral/25',
        className,
      )}
      {...rest}
    >
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
});

export function Card({ className, children, hover }: { className?: string; children: ReactNode; hover?: boolean }) {
  return <div className={cx('card', hover && 'transition-colors duration-200 hover:border-line-strong hover:bg-panel-2', className)}>{children}</div>;
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cx('skeleton', className)} aria-hidden />;
}

export function Avatar({ name, color, size = 32, online, ring }: { name: string; color?: string | null; size?: number; online?: boolean; ring?: boolean }) {
  const c = color ?? '#8D8D87';
  return (
    <span className="relative inline-flex shrink-0" title={name}>
      <span
        className={cx('inline-flex items-center justify-center rounded-full font-mono font-medium select-none', ring && 'ring-2 ring-ink')}
        style={{ width: size, height: size, fontSize: size * 0.36, background: `color-mix(in srgb, ${c} 18%, #131315)`, color: c, boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${c} 40%, transparent)` }}
      >
        {initials(name)}
      </span>
      {online !== undefined && (
        <span
          className={cx('absolute -bottom-0.5 -right-0.5 rounded-full ring-2 ring-panel', online ? 'bg-lime' : 'bg-faint')}
          style={{ width: Math.max(8, size * 0.28), height: Math.max(8, size * 0.28) }}
          aria-label={online ? 'online' : 'offline'}
        />
      )}
    </span>
  );
}

export function AvatarStack({ users, size = 28, max = 5 }: { users: { name: string; avatarColor?: string | null }[]; size?: number; max?: number }) {
  const extra = users.length - max;
  return (
    <div className="flex items-center">
      {users.slice(0, max).map((u, i) => (
        <span key={i} style={{ marginLeft: i ? -size * 0.3 : 0 }}><Avatar name={u.name} color={u.avatarColor} size={size} ring /></span>
      ))}
      {extra > 0 && <span className="ml-1.5 label">+{extra}</span>}
    </div>
  );
}

export function CountUp({ value, duration = 1.1, className }: { value: number; duration?: number; className?: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const c = animate(0, value, { duration, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setN(Math.round(v)), onComplete: () => setN(value) });
    return () => c.stop();
  }, [value, duration]);
  return <span className={className}>{n}</span>;
}

export function ScoreRing({ score, size = 200, stroke = 10, label = 'overall' }: { score: number; size?: number; stroke?: number; label?: string }) {
  const r = (size - stroke) / 2, circ = 2 * Math.PI * r, tone = scoreTone(score);
  return (
    <div className="relative" style={{ width: size, height: size }} role="img" aria-label={`${label} score ${score} out of 100`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(255 255 255 / 0.06)" strokeWidth={stroke} />
        {Array.from({ length: 40 }).map((_, i) => {
          const a = (i / 40) * 2 * Math.PI, r1 = r + stroke / 2 + 6, r2 = r1 + (i % 10 === 0 ? 6 : 3);
          return <line key={i} x1={size / 2 + r1 * Math.cos(a)} y1={size / 2 + r1 * Math.sin(a)} x2={size / 2 + r2 * Math.cos(a)} y2={size / 2 + r2 * Math.sin(a)} stroke="rgb(255 255 255 / 0.12)" strokeWidth={1} />;
        })}
        <motion.circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke={tone} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={circ} initial={{ strokeDashoffset: circ }} animate={{ strokeDashoffset: circ * (1 - score / 100) }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono font-medium tabular-nums" style={{ fontSize: size * 0.28, lineHeight: 1 }}><CountUp value={score} /></span>
        <span className="label mt-1">{label}</span>
      </div>
    </div>
  );
}

export function ProgressRing({ value, max, size = 44 }: { value: number; max: number; size?: number }) {
  const stroke = 4, r = (size - stroke) / 2, circ = 2 * Math.PI * r, pct = Math.min(1, value / Math.max(1, max));
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={`${value} of ${max} sessions this week`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(255 255 255 / 0.08)" strokeWidth={stroke} />
        <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={pct >= 1 ? 'var(--color-lime)' : 'var(--color-chalk)'} strokeWidth={stroke}
          strokeLinecap="round" strokeDasharray={circ} initial={{ strokeDashoffset: circ }} animate={{ strokeDashoffset: circ * (1 - pct) }} transition={{ duration: 0.9, ease: 'easeOut' }} />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-mono text-[11px] tabular-nums">{value}/{max}</span>
    </div>
  );
}

export function EmptyState({ icon, title, body, action }: { icon: ReactNode; title: string; body: string; action?: ReactNode }) {
  return (
    <div className="card dots flex flex-col items-center text-center px-6 py-12">
      <div className="size-11 rounded-xl border border-line-strong bg-panel-2 flex items-center justify-center text-dim mb-4">{icon}</div>
      <h3 className="font-medium">{title}</h3>
      <p className="text-sm text-dim mt-1 max-w-sm">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string }>(function Input({ label, hint, id, className, ...rest }, ref) {
  const fid = id ?? `f-${label.replace(/\W+/g, '-').toLowerCase()}`;
  return (
    <label htmlFor={fid} className="block">
      <span className="text-[13px] text-dim">{label}</span>
      <input
        ref={ref} id={fid}
        className={cx('mt-1.5 w-full h-10 rounded-xl bg-ink border border-line-strong px-3 text-sm text-chalk placeholder:text-faint outline-none transition-colors focus:border-lime/70 [color-scheme:dark]', className)}
        {...rest}
      />
      {hint && <span className="text-xs text-faint mt-1 block">{hint}</span>}
    </label>
  );
});

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-[2px]" onClick={onClose} />
          <motion.div
            role="dialog" aria-modal="true" aria-label={title}
            className="relative w-full sm:max-w-md card rounded-b-none sm:rounded-2xl p-6 bg-panel"
            initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 24, opacity: 0 }} transition={{ type: 'spring', stiffness: 380, damping: 32 }}
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-serif text-2xl">{title}</h2>
              <button onClick={onClose} className="p-1.5 rounded-lg text-dim hover:text-chalk hover:bg-white/5 cursor-pointer" aria-label="Close"><X className="size-4" /></button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export const Page = ({ children, className }: { children: ReactNode; className?: string }) => (
  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }} className={className}>
    {children}
  </motion.div>
);

export const stagger = { show: { transition: { staggerChildren: 0.05 } } };
export const rise = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } } };
