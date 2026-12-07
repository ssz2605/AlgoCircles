import { useState } from 'react';
import { useInterval } from '../lib/useInterval';

export default function Countdown({ to }: { to: string }) {
  const [now, setNow] = useState(Date.now());
  useInterval(() => setNow(Date.now()), 1000);
  const diff = Math.max(0, new Date(to).getTime() - now);
  if (diff === 0) return <span className="font-mono text-lime">Starting now</span>;
  const d = Math.floor(diff / 86_400_000), h = Math.floor(diff / 3_600_000) % 24, m = Math.floor(diff / 60_000) % 60, s = Math.floor(diff / 1000) % 60;
  const parts = [d && ['d', d], ['h', h], ['m', m], ['s', s]].filter(Boolean) as [string, number][];
  return (
    <span className="inline-flex gap-3 font-mono tabular-nums" aria-label={`Starts in ${d} days ${h} hours ${m} minutes`}>
      {parts.map(([u, v]) => (
        <span key={u}><span className="text-2xl sm:text-3xl text-chalk">{String(v).padStart(2, '0')}</span><span className="text-faint text-sm ml-0.5">{u}</span></span>
      ))}
    </span>
  );
}
