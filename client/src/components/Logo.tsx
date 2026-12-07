import { Link } from 'react-router-dom';

export function Mark({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <path d="M22.5 10.5A8 8 0 1 0 22.5 21.5" fill="none" stroke="var(--color-lime)" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="24.5" cy="16" r="1.8" fill="var(--color-chalk)" />
    </svg>
  );
}

export default function Logo({ to = '/' }: { to?: string }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2 group" aria-label="AlgoCircles home">
      <Mark />
      <span className="font-serif text-[24px] leading-none tracking-tight">Algo<em className="text-lime">Circles</em></span>
    </Link>
  );
}
