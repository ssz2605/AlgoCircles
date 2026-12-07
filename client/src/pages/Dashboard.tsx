import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, CalendarClock, Clock3, FileText, Link2, Plus, Users } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import type { CircleCard, Report, Session } from '../lib/types';
import { fmtDate, fmtDateTime, scoreTone } from '../lib/format';
import { Avatar, AvatarStack, Button, Card, EmptyState, Input, Modal, Page, ProgressRing, Skeleton, rise, stagger } from '../components/ui';
import Countdown from '../components/Countdown';
import { useToast } from '../components/toast';

interface Dash {
  circles: CircleCard[];
  nextSession: (Session & { circle: { _id: string; name: string } }) | null;
  recentReports: (Report & { session: Session })[];
}

function NewCircle({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [f, setF] = useState({ name: '', goal: '', weeklyTarget: 2 });
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();
  const toast = useToast();
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setLoading(true);
    try {
      const r = await api<{ id: string }>('/circles', { body: f });
      toast('Circle created. Share the invite link next.');
      nav(`/circles/${r.id}`);
    } catch (err) { toast((err as Error).message, 'error'); } finally { setLoading(false); }
  };
  return (
    <Modal open={open} onClose={onClose} title="New circle">
      <form onSubmit={submit} className="space-y-4">
        <Input label="Name" placeholder="Graph Grinders" required minLength={2} maxLength={60} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoFocus />
        <Input label="Goal" placeholder="Graphs in 4 weeks" required minLength={3} maxLength={120} value={f.goal} onChange={(e) => setF({ ...f, goal: e.target.value })} />
        <div>
          <span className="text-[13px] text-dim">Sessions per week</span>
          <div className="mt-1.5 grid grid-cols-5 gap-2" role="radiogroup" aria-label="Sessions per week">
            {[1, 2, 3, 4, 5].map((n) => (
              <button type="button" key={n} role="radio" aria-checked={f.weeklyTarget === n} onClick={() => setF({ ...f, weeklyTarget: n })}
                className={`h-10 rounded-xl border font-mono text-sm cursor-pointer transition-colors ${f.weeklyTarget === n ? 'border-lime bg-lime/10 text-lime' : 'border-line-strong text-dim hover:text-chalk'}`}>{n}</button>
            ))}
          </div>
        </div>
        <Button className="w-full" loading={loading}>Create circle</Button>
        <p className="text-xs text-faint text-center">Up to 6 members. You approve every join request.</p>
      </form>
    </Modal>
  );
}

function JoinByCode({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [v, setV] = useState('');
  const nav = useNavigate();
  const code = v.trim().split('/').filter(Boolean).pop() ?? '';
  return (
    <Modal open={open} onClose={onClose} title="Join a circle">
      <form onSubmit={(e) => { e.preventDefault(); if (code) nav(`/join/${code}`); }} className="space-y-4">
        <Input label="Invite link or code" placeholder="https://…/join/abc123" value={v} onChange={(e) => setV(e.target.value)} autoFocus required />
        <Button className="w-full" disabled={!code}>Continue</Button>
      </form>
    </Modal>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [d, setD] = useState<Dash | null>(null);
  const [error, setError] = useState('');
  const [modal, setModal] = useState<'new' | 'join' | null>(null);
  useEffect(() => { api<Dash>('/circles').then(setD).catch((e) => setError(e.message)); }, []);

  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const active = d?.circles.filter((c) => c.myStatus === 'approved') ?? [];
  const pending = d?.circles.filter((c) => c.myStatus === 'pending') ?? [];

  return (
    <Page>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
          <h1 className="font-serif text-4xl sm:text-5xl mt-2">{greet}, {user!.name.split(' ')[0]}.</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setModal('join')}><Link2 className="size-4" /> Join</Button>
          <Button onClick={() => setModal('new')}><Plus className="size-4" /> New circle</Button>
        </div>
      </div>

      {error && <p className="mt-8 text-coral text-sm" role="alert">{error}</p>}

      <section className="mt-10" aria-label="Next session">
        {!d ? <Skeleton className="h-36" /> : d.nextSession ? (
          <Card className="relative overflow-hidden p-6 sm:p-7">
            <div className="absolute inset-0 dots opacity-60 [mask-image:linear-gradient(to_left,black,transparent_60%)]" aria-hidden />
            <div className="relative flex flex-col sm:flex-row sm:items-center gap-6 justify-between">
              <div>
                <p className="label flex items-center gap-2"><CalendarClock className="size-3.5" /> Next session · {d.nextSession.circle.name}</p>
                <h2 className="text-2xl font-medium mt-3">{d.nextSession.problemTitle}</h2>
                <div className="mt-2 flex items-center gap-2 text-sm text-dim">
                  <Avatar name={d.nextSession.teacher.name} color={d.nextSession.teacher.avatarColor} size={20} />
                  {d.nextSession.teacher.name} teaches · {fmtDateTime(d.nextSession.scheduledAt)}
                </div>
              </div>
              <div className="flex flex-col sm:items-end gap-4">
                {d.nextSession.status === 'live' ? <span className="label text-lime! flex items-center gap-2"><span className="size-2 rounded-full bg-lime animate-pulse" /> live now</span> : <Countdown to={d.nextSession.scheduledAt} />}
                <Link to={`/room/${d.nextSession._id}`}><Button variant={d.nextSession.status === 'live' ? 'primary' : 'secondary'}>Enter room <ArrowRight className="size-4" /></Button></Link>
              </div>
            </div>
          </Card>
        ) : null}
      </section>

      <section className="mt-12" aria-labelledby="my-circles">
        <div className="flex items-center justify-between mb-4">
          <h2 id="my-circles" className="label">My circles</h2>
          {active.length > 0 && <span className="label">{active.length}</span>}
        </div>
        {!d ? (
          <div className="grid sm:grid-cols-2 gap-4">{[0, 1].map((i) => <Skeleton key={i} className="h-44" />)}</div>
        ) : active.length === 0 ? (
          <EmptyState icon={<Users className="size-5" />} title="No circles yet" body="Start one around a goal, or join a friend’s with their invite link."
            action={<div className="flex gap-2"><Button variant="secondary" onClick={() => setModal('join')}>Join with link</Button><Button onClick={() => setModal('new')}><Plus className="size-4" /> New circle</Button></div>} />
        ) : (
          <motion.div variants={stagger} initial="hidden" animate="show" className="grid sm:grid-cols-2 gap-4">
            {active.map((c) => (
              <motion.div key={c.id} variants={rise}>
                <Link to={`/circles/${c.id}`} className="block group">
                  <Card hover className="p-5 h-full">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <h3 className="font-medium text-lg truncate group-hover:text-lime transition-colors">{c.name}</h3>
                        <p className="text-sm text-dim mt-0.5 truncate">{c.goal}</p>
                      </div>
                      <ProgressRing value={c.weekDone} max={c.weeklyTarget} />
                    </div>
                    <div className="mt-7 flex items-center justify-between">
                      <AvatarStack users={c.members} />
                      <span className="text-xs text-faint flex items-center gap-1.5">
                        {c.nextSession ? <><Clock3 className="size-3.5" /> {c.nextSession.problemTitle} · {fmtDate(c.nextSession.scheduledAt)}</> : 'Nothing scheduled'}
                      </span>
                    </div>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        )}
        {pending.length > 0 && (
          <div className="mt-4 space-y-2">
            {pending.map((c) => (
              <div key={c.id} className="flex items-center justify-between rounded-xl border border-dashed border-line-strong px-4 py-3 text-sm">
                <span><span className="text-chalk">{c.name}</span> <span className="text-dim">· waiting for the owner to approve you</span></span>
                <span className="label text-amber!">pending</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mt-12" aria-labelledby="recent">
        <h2 id="recent" className="label mb-4">Recent reports</h2>
        {!d ? <Skeleton className="h-40" /> : d.recentReports.length === 0 ? (
          <EmptyState icon={<FileText className="size-5" />} title="No reports yet" body="When a teacher ends a session, their report shows up here." />
        ) : (
          <Card className="divide-y divide-line">
            {d.recentReports.map((r) => (
              <Link key={r._id} to={`/reports/${r._id}`} className="flex items-center gap-4 px-5 py-4 hover:bg-white/[0.02] transition-colors group first:rounded-t-2xl last:rounded-b-2xl">
                <span className="font-mono text-lg w-10 tabular-nums" style={{ color: scoreTone(r.overall_score ?? 0) }}>{r.overall_score}</span>
                <div className="min-w-0 flex-1">
                  <div className="truncate">{r.session?.problemTitle}</div>
                  <div className="text-xs text-dim">{r.session?.teacher?.name} · {fmtDate(r.createdAt)}</div>
                </div>
                <ArrowUpRight className="size-4 text-faint group-hover:text-chalk transition-colors" />
              </Link>
            ))}
          </Card>
        )}
      </section>

      <NewCircle open={modal === 'new'} onClose={() => setModal(null)} />
      <JoinByCode open={modal === 'join'} onClose={() => setModal(null)} />
    </Page>
  );
}
