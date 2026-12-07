import { motion } from 'framer-motion';
import type { Scores } from '../lib/types';
import { scoreTone } from '../lib/format';

const LABELS: Record<keyof Scores, string> = { approach: 'Approach', edge_cases: 'Edge cases', complexity: 'Complexity', clarity: 'Clarity' };

export default function SubScores({ scores, compact }: { scores: Scores; compact?: boolean }) {
  return (
    <div className={compact ? 'space-y-3' : 'space-y-4'}>
      {(Object.keys(LABELS) as (keyof Scores)[]).map((k, i) => (
        <div key={k}>
          <div className="flex items-baseline justify-between mb-1.5">
            <span className={compact ? 'text-xs text-dim' : 'text-sm text-dim'}>{LABELS[k]}</span>
            <span className="font-mono text-sm tabular-nums">{scores[k]}</span>
          </div>
          <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden" role="meter" aria-label={LABELS[k]} aria-valuenow={scores[k]} aria-valuemin={0} aria-valuemax={100}>
            <motion.div className="h-full rounded-full" style={{ background: scoreTone(scores[k]) }}
              initial={{ width: 0 }} whileInView={{ width: `${scores[k]}%` }} viewport={{ once: true }} transition={{ duration: 0.9, delay: 0.15 + i * 0.08, ease: [0.16, 1, 0.3, 1] }} />
          </div>
        </div>
      ))}
    </div>
  );
}
