import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, ArrowUpRight, Check, ChevronDown, CircleCheck, ExternalLink, Info, Link2, Loader2, RotateCcw, X } from 'lucide-react';
import { api } from '../lib/api';
import type { Report, Session } from '../lib/types';
import { fmtDate, mmss } from '../lib/format';
import { useInterval } from '../lib/useInterval';
import { Avatar, Button, Card, EmptyState, Page, ScoreRing, Skeleton, rise, stagger } from '../components/ui';
import SubScores from '../components/SubScores';
import Logo from '../components/Logo';
import { useToast } from '../components/toast';

const STAGES = [
  { key: 'queued', label: 'Uploaded' },
  { key: 'transcribing', label: 'Transcribing audio' },
  { key: 'analyzing', label: 'Reviewing the explanation' },
  { key: 'done', label: 'Report ready' },
] as const;

function Processing({ report, onRetry }: { report: Report; onRetry: () => void }) {
  const idx = STAGES.findIndex((s) => s.key === report.stage);
  if (report.status === 'failed') {
    return (
      <Card className="p-8 max-w-lg mx-auto text-center">
        <div className="size-11 mx-auto rounded-xl bg-coral/10 text-coral flex items-center justify-center"><X className="size-5" /></div>
        <h2 className="mt-4 text-lg font-medium">The report couldn’t be generated</h2>
        <p className="text-sm text-dim mt-1">{report.error ?? 'Something went wrong.'}</p>
        <Button className="mt-6" onClick={onRetry}><RotateCcw className="size-4" /> Try again</Button>
      </Card>
    );
  }
  return (
    <Card className="p-8 max-w-lg mx-auto">
      <p className="label">Working on it</p>
      <h2 className="font-serif text-3xl mt-2">Writing up the report…</h2>
      <p className="text-sm text-dim mt-1">This usually takes under a minute. You can leave this page.</p>
      <ol className="mt-8 space-y-4">
        {STAGES.map((s, i) => {
          const done = i < idx || (i === idx && s.key === 'done'), cur = i === idx && s.key !== 'done';
          return (
            <li key={s.key} className="flex items-center gap-3">
              <span className={`size-6 rounded-full border flex items-center justify-center ${done ? 'border-lime bg-lime text-ink' : cur ? 'border-lime text-lime' : 'border-line-strong text-faint'}`}>
                {done ? <Check className="size-3.5" /> : cur ? <Loader2 className="size-3.5 animate-spin" /> : <span className="font-mono text-[10px]">{i + 1}</span>}
              </span>
              <span className={done || cur ? 'text-chalk text-sm' : 'text-faint text-sm'}>{s.label}</span>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}

function Transcript({ session }: { session: Session }) {
  const [open, setOpen] = useState(false);
  const segs = session.transcript?.segments?.length ? session.transcript.segments : session.transcript?.text ? [{ start: 0, end: 0, text: session.transcript.text }] : [];
  if (!segs.length) return null;
  return (
    <Card>
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="w-full flex items-center justify-between px-5 sm:px-6 h-14 cursor-pointer">
        <span className="label">Transcript · {segs.length} segments</span>
        <ChevronDown className={`size-4 text-dim transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
            <ol className="px-5 sm:px-6 pb-6 space-y-3 border-t border-line pt-5">
              {segs.map((s, i) => (
                <li key={i} className="grid grid-cols-[52px_1fr] gap-3 text-sm">
                  <span className="font-mono text-xs text-faint pt-0.5 tabular-nums">{mmss(s.start)}</span>
                  <span className="text-chalk/85 leading-relaxed">{s.text}</span>
                </li>
              ))}
            </ol>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}

function problemLink(title: string) {
  const clean = title.replace(/\s*\(.*?\)\s*/g, ' ').trim();
  return `https://leetcode.com/problemset/?search=${encodeURIComponent(clean)}`;
}

export default function ReportPage({ shared }: { shared?: boolean }) {
  const { id, shareId } = useParams();
  const [data, setData] = useState<{ report: Report; session: Session } | null>(null);
  const [error, setError] = useState('');
  const toast = useToast();
  const load = useCallback(
    () => api<{ report: Report; session: Session }>(shared ? `/reports/share/${shareId}` : `/reports/${id}`).then(setData).catch((e) => setError(e.message)),
    [id, shareId, shared],
  );
  useEffect(() => { load(); }, [load]);
  const busy = data && (data.report.status === 'pending' || data.report.status === 'processing');
  useInterval(load, busy ? 2000 : null);

  const share = async () => {
    await navigator.clipboard.writeText(`${location.origin}/r/${data!.report.shareId}`);
    toast('Share link copied');
  };
  const retry = async () => {
    try { await api(`/reports/${data!.report._id}/retry`, { method: 'POST' }); load(); } catch (e) { toast((e as Error).message, 'error'); }
  };

  const wrap = (node: React.ReactNode) => shared ? (
    <div className="min-h-dvh">
      <header className="mx-auto max-w-5xl px-4 sm:px-8 h-16 flex items-center justify-between">
        <Logo />
        <Link to="/signup"><Button size="sm" variant="secondary">Start your own circle</Button></Link>
      </header>
      <main className="mx-auto max-w-5xl px-4 sm:px-8 py-8">{node}</main>
    </div>
  ) : <>{node}</>;

  if (error) return wrap(<EmptyState icon={<X className="size-5" />} title="Report not found" body={error} action={<Link to={shared ? '/' : '/app'}><Button variant="secondary">Go back</Button></Link>} />);
  if (!data) return wrap(<div className="space-y-6"><Skeleton className="h-16 w-2/3" /><div className="grid md:grid-cols-[280px_1fr] gap-6"><Skeleton className="h-72" /><Skeleton className="h-72" /></div><Skeleton className="h-48" /></div>);

  const { report: r, session: s } = data;
  const circleId = typeof s.circle === 'string' ? s.circle : s.circle._id;

  return wrap(
    <Page>
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
        <div className="min-w-0">
          {!shared && <Link to={`/circles/${circleId}`} className="label hover:text-chalk">← Back to circle</Link>}
          <h1 className="font-serif text-4xl sm:text-5xl mt-3">{s.problemTitle}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-dim">
            <span className="inline-flex items-center gap-2"><Avatar name={s.teacher.name} color={s.teacher.avatarColor} size={22} /> Taught by {s.teacher.name}</span>
            <span className="text-faint">·</span>
            <span>{fmtDate(s.endedAt ?? r.createdAt)}</span>
            <span className="text-faint">·</span>
            <a href={s.problemUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-chalk">Problem <ExternalLink className="size-3" /></a>
          </div>
        </div>
        {r.status === 'ready' && <Button variant="secondary" onClick={share}><Link2 className="size-4" /> Share report</Button>}
      </header>

      <div className="mt-10">
        {r.status !== 'ready' ? <Processing report={r} onRetry={retry} /> : (
          <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-6">
            <motion.div variants={rise} className="grid md:grid-cols-[300px_1fr] gap-6">
              <Card className="p-7 flex flex-col items-center justify-center dots">
                <ScoreRing score={r.overall_score!} size={210} />
              </Card>
              <Card className="p-6 sm:p-7 flex flex-col">
                <p className="label mb-5">Breakdown</p>
                <SubScores scores={r.scores!} />
                <div className="mt-auto pt-6 flex gap-2.5 text-xs text-dim leading-relaxed">
                  <Info className="size-3.5 shrink-0 mt-0.5" />
                  <p>{r.confidence_note}</p>
                </div>
              </Card>
            </motion.div>

            <motion.div variants={rise} className="grid md:grid-cols-2 gap-6 items-start">
              <Card className="p-6">
                <h2 className="label flex items-center gap-2 text-lime!"><CircleCheck className="size-3.5" /> What landed</h2>
                <ul className="mt-5 space-y-4">
                  {r.strengths!.map((t, i) => (
                    <li key={i} className="flex gap-3 text-sm leading-relaxed">
                      <span className="font-mono text-xs text-faint pt-0.5">0{i + 1}</span>
                      <span className="text-chalk/90">{t}</span>
                    </li>
                  ))}
                </ul>
              </Card>
              <Card className="p-6">
                <h2 className="label flex items-center gap-2 text-amber!"><AlertTriangle className="size-3.5" /> What was skipped</h2>
                <ul className="mt-5 space-y-5">
                  {r.gaps!.length === 0 && <li className="text-sm text-dim">No major gaps found.</li>}
                  {r.gaps!.map((g, i) => (
                    <li key={i} className="text-sm">
                      <p className="font-medium">{g.topic}</p>
                      <p className="text-dim mt-1 leading-relaxed">{g.what_was_missed}</p>
                      <p className="mt-2 leading-relaxed pl-3 border-l-2 border-amber/40 text-chalk/85">{g.suggestion}</p>
                    </li>
                  ))}
                </ul>
              </Card>
            </motion.div>

            <motion.div variants={rise}>
              <h2 className="label mb-4">Try next</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {r.follow_up_problems!.map((p, i) => (
                  <a key={i} href={problemLink(p.title)} target="_blank" rel="noreferrer" className="group">
                    <Card hover className="p-5 h-full">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-medium group-hover:text-lime transition-colors">{p.title}</h3>
                        <ArrowUpRight className="size-4 text-faint group-hover:text-lime shrink-0 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </div>
                      <p className="text-sm text-dim mt-2 leading-relaxed">{p.why}</p>
                    </Card>
                  </a>
                ))}
              </div>
            </motion.div>

            <motion.div variants={rise}><Transcript session={s} /></motion.div>
            <p className="text-xs text-faint text-center pt-2">AI-generated from the transcript ({r.model}). A suggestion, not a final judgment.</p>
          </motion.div>
        )}
      </div>
    </Page>,
  );
}
