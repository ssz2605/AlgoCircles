import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Check, Copy, CalendarPlus, ExternalLink, Loader2, Radio, Target, X } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import type { CircleDetail, Session } from '../lib/types';
import { fmtDate, fmtDateTime, relative, scoreTone } from '../lib/format';
import { Avatar, Button, Card, EmptyState, Input, Modal, Page, ProgressRing, Skeleton, rise, stagger } from '../components/ui';
import { useToast } from '../components/toast';

function Schedule({ circle, open, onClose, onDone }: { circle: CircleDetail; open: boolean; onClose: () => void; onDone: () => void }) {
  const { user } = useAuth();
  const tomorrow = new Date(Date.now() + 86_400_000); tomorrow.setMinutes(0, 0, 0);
  const local = new Date(tomorrow.getTime() - tomorrow.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
  const [f, setF] = useState({ problemTitle: '', problemUrl: '', teacherId: user!.id, scheduledAt: local });
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  const approved = circle.members.filter((m) => m.status === 'approved');
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setLoading(true);
    try {
      await api(`/circles/${circle.id}/sessions`, { body: { ...f, scheduledAt: new Date(f.scheduledAt).toISOString() } });
      toast('Session scheduled'); onDone(); onClose();
    } catch (err) { toast((err as Error).message, 'error'); } finally { setLoading(false); }
  };
  return (
    <Modal open={open} onClose={onClose} title="Schedule a session">
      <form onSubmit={submit} className="space-y-4">
        <Input label="Problem" placeholder="Network Delay Time" required value={f.problemTitle} onChange={(e) => setF({ ...f, problemTitle: e.target.value })} autoFocus />
        <Input label="Problem link" type="url" placeholder="https://leetcode.com/problems/…" hint="LeetCode, Codeforces, AtCoder, CSES, GFG or HackerRank" required value={f.problemUrl} onChange={(e) => setF({ ...f, problemUrl: e.target.value })} />
        <div>
          <span className="text-[13px] text-dim">Who teaches?</span>
          <div className="mt-1.5 flex flex-wrap gap-2" role="radiogroup" aria-label="Teacher">
            {approved.map((m) => (
              <button type="button" key={m.id} role="radio" aria-checked={f.teacherId === m.id} onClick={() => setF({ ...f, teacherId: m.id })}
                className={`flex items-center gap-2 h-9 pl-1.5 pr-3 rounded-full border text-sm cursor-pointer transition-colors ${f.teacherId === m.id ? 'border-lime bg-lime/10 text-chalk' : 'border-line-strong text-dim hover:text-chalk'}`}>
                <Avatar name={m.name} color={m.avatarColor} size={24} /> {m.name.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>
        <Input label="When" type="datetime-local" required value={f.scheduledAt} onChange={(e) => setF({ ...f, scheduledAt: e.target.value })} />
        <Button className="w-full" loading={loading}>Schedule</Button>
      </form>
    </Modal>
  );
}

function SessionRow({ s }: { s: Session }) {
  const report = typeof s.report === 'object' ? s.report : undefined;
  const upcoming = s.status !== 'ended';
  return (
    <motion.li variants={rise} className="relative pl-8 pb-6 last:pb-0">
      <span className={`absolute left-[7px] top-2 size-2.5 rounded-full ring-4 ring-ink ${s.status === 'live' ? 'bg-lime animate-pulse' : upcoming ? 'bg-chalk' : 'bg-faint'}`} aria-hidden />
      <Card hover className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="font-medium truncate">{s.problemTitle}</h3>
            <a href={s.problemUrl} target="_blank" rel="noreferrer" className="text-faint hover:text-chalk" aria-label={`Open ${s.problemTitle}`}><ExternalLink className="size-3.5" /></a>
          </div>
          <div className="mt-1 flex items-center gap-2 text-sm text-dim">
            <Avatar name={s.teacher.name} color={s.teacher.avatarColor} size={18} />
            <span className="truncate">{s.teacher.name} · {upcoming ? fmtDateTime(s.scheduledAt) : fmtDate(s.endedAt ?? s.scheduledAt)}</span>
          </div>
        </div>
        {upcoming ? (
          <div className="flex items-center gap-3">
            {s.status === 'live' ? <span className="label text-lime! flex items-center gap-1.5"><Radio className="size-3.5" /> live</span> : <span className="label">{relative(s.scheduledAt)}</span>}
            <Link to={`/room/${s._id}`}><Button size="sm" variant={s.status === 'live' ? 'primary' : 'secondary'}>Enter room</Button></Link>
          </div>
        ) : report ? (
          <Link to={`/reports/${report._id}`} className="flex items-center gap-3 group">
            {report.status === 'ready' ? (
              <span className="font-mono text-xl tabular-nums" style={{ color: scoreTone(report.overall_score ?? 0) }}>{report.overall_score}</span>
            ) : report.status === 'failed' ? <span className="label text-coral!">failed</span> : <span className="label flex items-center gap-1.5"><Loader2 className="size-3 animate-spin" /> processing</span>}
            <span className="text-sm text-dim group-hover:text-chalk flex items-center gap-1">Report <ArrowRight className="size-3.5" /></span>
          </Link>
        ) : <span className="label">no report</span>}
      </Card>
    </motion.li>
  );
}

export default function CirclePage() {
  const { id } = useParams();
  const [c, setC] = useState<CircleDetail | null>(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [scheduling, setScheduling] = useState(false);
  const toast = useToast();
  const load = useCallback(() => api<CircleDetail>(`/circles/${id}`).then(setC).catch((e) => setError(e.message)), [id]);
  useEffect(() => { setC(null); load(); }, [load]);

  if (error) return <EmptyState icon={<X className="size-5" />} title="Can’t open this circle" body={error} action={<Link to="/app"><Button variant="secondary">Back home</Button></Link>} />;
  if (!c) return <div className="space-y-6"><Skeleton className="h-28" /><Skeleton className="h-20" /><Skeleton className="h-64" /></div>;

  const isOwner = c.myRole === 'owner';
  const approved = c.members.filter((m) => m.status === 'approved');
  const pending = c.members.filter((m) => m.status === 'pending');
  const upcoming = c.sessions.filter((s) => s.status !== 'ended').sort((a, b) => +new Date(a.scheduledAt) - +new Date(b.scheduledAt));
  const past = c.sessions.filter((s) => s.status === 'ended');
  const inviteUrl = `${location.origin}/join/${c.inviteCode}`;

  const copyInvite = async () => {
    await navigator.clipboard.writeText(inviteUrl);
    setCopied(true); toast('Invite link copied'); setTimeout(() => setCopied(false), 2000);
  };
  const act = async (userId: string, action: 'approve' | 'reject') => {
    try { await api(`/circles/${c.id}/members/${userId}/${action}`, { method: 'POST' }); toast(action === 'approve' ? 'Member approved' : 'Request declined'); load(); }
    catch (e) { toast((e as Error).message, 'error'); }
  };

  return (
    <Page>
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div>
          <p className="label">Circle</p>
          <h1 className="font-serif text-4xl sm:text-5xl mt-2">{c.name}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line-strong px-3 py-1 text-dim"><Target className="size-3.5 text-lime" /> {c.goal}</span>
            <span className="inline-flex items-center rounded-full border border-line-strong px-3 py-1 text-dim font-mono text-xs">{c.weeklyTarget}× / week</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <ProgressRing value={c.weekDone} max={c.weeklyTarget} size={52} />
            <span className="text-xs text-dim leading-tight">this<br />week</span>
          </div>
          <Button onClick={() => setScheduling(true)}><CalendarPlus className="size-4" /> Schedule</Button>
        </div>
      </header>

      <section className="mt-10 grid lg:grid-cols-[1fr_300px] gap-6 items-start">
        <div className="space-y-10 min-w-0">
          <div>
            <h2 className="label mb-4">Upcoming</h2>
            {upcoming.length ? (
              <motion.ul variants={stagger} initial="hidden" animate="show" className="relative before:absolute before:left-[11px] before:top-3 before:bottom-3 before:w-px before:bg-line">
                {upcoming.map((s) => <SessionRow key={s._id} s={s} />)}
              </motion.ul>
            ) : <EmptyState icon={<CalendarPlus className="size-5" />} title="Nothing scheduled" body="Pick a problem and a teacher. A session a week keeps the circle going." action={<Button onClick={() => setScheduling(true)}>Schedule a session</Button>} />}
          </div>
          <div>
            <h2 className="label mb-4">Past sessions</h2>
            {past.length ? (
              <motion.ul variants={stagger} initial="hidden" animate="show" className="relative before:absolute before:left-[11px] before:top-3 before:bottom-3 before:w-px before:bg-line">
                {past.map((s) => <SessionRow key={s._id} s={s} />)}
              </motion.ul>
            ) : <p className="text-sm text-faint">Reports from finished sessions will appear here.</p>}
          </div>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-8">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h2 className="label">Members</h2>
              <span className="font-mono text-xs text-faint">{approved.length}/{c.maxMembers}</span>
            </div>
            <ul className="mt-4 space-y-3">
              {approved.map((m) => (
                <li key={m.id} className="flex items-center gap-3">
                  <Avatar name={m.name} color={m.avatarColor} size={30} online={m.online} />
                  <span className="text-sm flex-1 truncate">{m.name}</span>
                  {m.role === 'owner' && <span className="label">owner</span>}
                </li>
              ))}
            </ul>
            {isOwner && pending.length > 0 && (
              <div className="mt-5 pt-4 border-t border-line">
                <h3 className="label text-amber! mb-3">Requests · {pending.length}</h3>
                <ul className="space-y-2.5">
                  {pending.map((m) => (
                    <li key={m.id} className="flex items-center gap-2">
                      <Avatar name={m.name} color={m.avatarColor} size={26} />
                      <span className="text-sm flex-1 truncate">{m.name}</span>
                      <button onClick={() => act(m.id, 'approve')} className="p-1.5 rounded-md text-lime hover:bg-lime/10 cursor-pointer" aria-label={`Approve ${m.name}`}><Check className="size-4" /></button>
                      <button onClick={() => act(m.id, 'reject')} className="p-1.5 rounded-md text-coral hover:bg-coral/10 cursor-pointer" aria-label={`Decline ${m.name}`}><X className="size-4" /></button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {approved.length < c.maxMembers && (
              <button onClick={copyInvite} className="mt-5 w-full flex items-center justify-between gap-2 rounded-xl border border-dashed border-line-strong px-3 h-10 text-sm text-dim hover:text-chalk hover:border-white/25 transition-colors cursor-pointer">
                <span className="truncate font-mono text-xs">/join/{c.inviteCode}</span>
                {copied ? <Check className="size-4 text-lime" /> : <Copy className="size-4" />}
              </button>
            )}
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h2 className="label">Consistency</h2>
              <span className="label">{new Date().toLocaleDateString(undefined, { month: 'long' })}</span>
            </div>
            {c.monthTotal === 0 ? <p className="text-sm text-faint mt-4">No sessions held this month yet.</p> : (
              <ul className="mt-4 space-y-3">
                {approved.map((m) => (
                  <li key={m.id}>
                    <div className="flex justify-between text-xs mb-1.5"><span className="text-dim">{m.name.split(' ')[0]}</span><span className="font-mono">{m.attended}/{c.monthTotal}</span></div>
                    <div className="flex gap-1" aria-label={`${m.name} attended ${m.attended} of ${c.monthTotal}`}>
                      {Array.from({ length: c.monthTotal }).map((_, i) => (
                        <span key={i} className={`h-1.5 flex-1 rounded-full ${i < m.attended ? 'bg-lime' : 'bg-white/[0.07]'}`} />
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </aside>
      </section>

      <Schedule circle={c} open={scheduling} onClose={() => setScheduling(false)} onDone={load} />
    </Page>
  );
}
