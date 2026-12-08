import { useId } from 'react';
import useCountUp from '../hooks/useCountUp';

export default function ScoreRing({ score, from = 0, size = 200, stroke = 16, animate = true, duration = 1800 }) {
  const id = useId().replace(/:/g, '');
  const live = useCountUp(score, { from: animate ? from : score, duration });
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`Score ${score} out of 100`}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#d7263d" />
            <stop offset="100%" stopColor="#e8672a" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#f4dedd" strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke={`url(#${id})`} strokeWidth={stroke}
          strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - live / 100)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <span className="ring-num" style={{ fontSize: size * 0.27 }}>{live}</span>
    </div>
  );
}
