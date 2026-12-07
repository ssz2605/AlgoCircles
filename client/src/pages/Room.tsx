import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Check, ExternalLink, Loader2, Mic, MicOff, PhoneOff, ShieldCheck, Square, Upload } from 'lucide-react';
import { LiveKitRoom, RoomAudioRenderer, useLocalParticipant, useParticipants } from '@livekit/components-react';
import type { Participant } from 'livekit-client';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import type { PUser, Session } from '../lib/types';
import { id as idOf, mmss } from '../lib/format';
import { useInterval } from '../lib/useInterval';
import { Avatar, Button, cx } from '../components/ui';
import { useToast } from '../components/toast';

interface Info { session: Session; members: PUser[]; allConsented: boolean; myRole: 'owner' | 'member'; livekitMock: boolean }
type Conn = { mock: true } | { mock: false; url: string; token: string };
interface Tile { id: string; name: string; color?: string | null; level: number; muted: boolean; simulated?: boolean }

/* ---------- participant tile ---------- */
function ParticipantTile({ t, teacher, me }: { t: Tile; teacher: boolean; me: boolean }) {
  const lvl = t.muted ? 0 : Math.min(1, t.level * 2.2);
  return (
    <motion.div layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center gap-6 w-32 sm:w-40">
      <div className="relative size-24 sm:size-28 flex items-center justify-center">
        <motion.span className="absolute inset-0 rounded-full border-2" style={{ borderColor: teacher ? 'var(--color-lime)' : 'var(--color-chalk)' }}
          animate={{ scale: 1 + lvl * 0.22, opacity: lvl > 0.04 ? 0.25 + lvl * 0.6 : 0 }} transition={{ type: 'spring', stiffness: 300, damping: 20 }} />
        <motion.span className="absolute inset-0 rounded-full" style={{ background: teacher ? 'var(--color-lime)' : 'var(--color-chalk)' }}
          animate={{ scale: 1 + lvl * 0.3, opacity: lvl * 0.12 }} transition={{ type: 'spring', stiffness: 200, damping: 20 }} />
        <Avatar name={t.name} color={t.color} size={88} />
        {t.muted && <span className="absolute bottom-0 right-1 size-7 rounded-full bg-panel-2 border border-line-strong flex items-center justify-center"><MicOff className="size-3.5 text-coral" /></span>}
      </div>
      <div className="text-center">
        <div className="text-sm">{t.name}{me && <span className="text-faint"> (you)</span>}</div>
        <div className="h-5 mt-1">
          {teacher ? <span className="label text-lime! rounded-full border border-lime/30 bg-lime/10 px-2 py-0.5">teaching</span>
            : t.simulated ? <span className="label text-faint!">simulated</span> : null}
        </div>
      </div>
    </motion.div>
  );
}

/* ---------- tile sources ---------- */
function useMockTiles(members: PUser[], meId: string, muted: boolean, teacherId: string): Tile[] {
  const [levels, setLevels] = useState<Record<string, number>>({});
  useInterval(() => {
    const t = Date.now() / 1000;
    setLevels(Object.fromEntries(members.map((m, i) => {
      const isT = m._id === teacherId;
      const base = isT ? 0.28 + 0.18 * Math.sin(t * 3.1) + Math.random() * 0.2 : Math.random() < 0.06 ? Math.random() * 0.4 : 0;
      return [m._id, Math.max(0, base + (i % 2) * 0.02)];
    })));
  }, 120);
  return members.map((m) => ({
    id: m._id, name: m.name, color: m.avatarColor,
    level: m._id === meId ? (muted ? 0 : (levels[m._id] ?? 0)) : levels[m._id] ?? 0,
    muted: m._id === meId ? muted : false, simulated: m._id !== meId,
  }));
}

function LiveTiles({ members, children }: { members: PUser[]; children: (tiles: Tile[]) => ReactNode }) {
  const participants = useParticipants();
  const [, force] = useState(0);
  useInterval(() => force((n) => n + 1), 100); // audioLevel is not reactive; sample it
  const tiles = participants.map((p: Participant) => {
    const m = members.find((x) => x._id === p.identity);
    return { id: p.identity, name: m?.name ?? p.name ?? 'Guest', color: m?.avatarColor, level: p.audioLevel ?? 0, muted: !p.isMicrophoneEnabled };
  });
  return <>{children(tiles)}</>;
}

/* ---------- teacher recorder (live mode) ---------- */
function useTeacherRecorder(track: MediaStreamTrack | undefined, enabled: boolean) {
  const rec = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const [recording, setRecording] = useState(false);
  useEffect(() => {
    if (!enabled || !track || rec.current) return;
    const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find((m) => MediaRecorder.isTypeSupported(m));
    const r = new MediaRecorder(new MediaStream([track]), mime ? { mimeType: mime } : undefined);
    r.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
    r.start(1000);
    rec.current = r;
    setRecording(true);
  }, [enabled, track]);
  const stop = useCallback(() => new Promise<Blob | null>((resolve) => {
    const r = rec.current;
    if (!r || r.state === 'inactive') return resolve(null);
    r.onstop = () => resolve(new Blob(chunks.current, { type: r.mimeType || 'audio/webm' }));
    r.stop();
    setRecording(false);
  }), []);
  return { recording, stop };
}

/* ---------- room chrome ---------- */
function Chrome(props: {
  info: Info; tiles: Tile[]; meId: string; muted: boolean; onMute: () => void; onLeave: () => void;
  onEnd: (() => void) | null; ending: boolean; recording: boolean; mock: boolean; file: File | null; onFile: (f: File | null) => void;
}) {
  const { info, tiles, meId, muted, onMute, onLeave, onEnd, ending, recording, mock, file, onFile } = props;
  const s = info.session;
  const [now, setNow] = useState(Date.now());
  useInterval(() => setNow(Date.now()), 1000);
  const elapsed = s.startedAt ? (now - new Date(s.startedAt).getTime()) / 1000 : 0;
  const present = s.participants.filter((p, i, a): p is PUser => typeof p !== 'string' && a.findIndex((q) => typeof q !== 'string' && q._id === p._id) === i);
  const consented = new Set(s.consents.map(String));
  const waiting = present.filter((p) => !consented.has(p._id));
  const fileRef = useRef<HTMLInputElement>(null);
  const circleName = typeof s.circle === 'string' ? '' : s.circle.name;

  return (
    <div className="min-h-dvh flex flex-col">
      <header className="flex items-center justify-between gap-3 h-16 px-4 sm:px-6 border-b border-line">
        <div className="flex items-center gap-3 min-w-0">
          <Link to={`/circles/${idOf(s.circle as never)}`} onClick={onLeave} className="p-2 -ml-2 rounded-lg text-dim hover:text-chalk hover:bg-white/5" aria-label="Back to circle"><ArrowLeft className="size-4" /></Link>
          <div className="min-w-0">
            <div className="text-sm truncate">{circleName}</div>
            <div className="label truncate">{mock ? 'demo room' : 'live room'}</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <AnimatePresence>
            {(recording || (mock && info.allConsented)) && (
              <motion.span initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                className="flex items-center gap-2 rounded-full border border-coral/30 bg-coral/10 px-3 h-8 label text-coral!" role="status">
                <span className="size-2 rounded-full bg-coral animate-pulse" /> {mock ? 'rec (demo)' : 'rec'}
              </motion.span>
            )}
          </AnimatePresence>
          <span className="font-mono text-sm tabular-nums text-dim" aria-label="Session time">{mmss(elapsed)}</span>
        </div>
      </header>

      <div className="flex-1 grid lg:grid-cols-[1fr_320px]">
        <section className="relative flex flex-col items-center justify-center px-4 py-10 dots" aria-label="Participants">
          {!info.allConsented && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-2 rounded-full border border-amber/30 bg-amber/10 px-3 h-8 text-xs text-amber whitespace-nowrap">
              <ShieldCheck className="size-3.5" /> Recording paused · waiting for {waiting.length || 'everyone'} to agree
            </div>
          )}
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-8 max-w-3xl">
            {tiles.map((t) => <ParticipantTile key={t.id} t={t} teacher={t.id === s.teacher._id} me={t.id === meId} />)}
          </div>
        </section>

        <aside className="border-t lg:border-t-0 lg:border-l border-line p-5 space-y-5 pb-32 lg:pb-5">
          <div className="card p-5">
            <p className="label">Pinned problem</p>
            <h2 className="text-lg font-medium mt-2">{s.problemTitle}</h2>
            <a href={s.problemUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-sm text-lime hover:underline underline-offset-4 break-all">
              {new URL(s.problemUrl).hostname.replace('www.', '')} <ExternalLink className="size-3.5" />
            </a>
            <div className="mt-4 pt-4 border-t border-line flex items-center gap-2.5 text-sm">
              <Avatar name={s.teacher.name} color={s.teacher.avatarColor} size={24} />
              <span className="text-dim"><span className="text-chalk">{s.teacher.name}</span> is teaching</span>
            </div>
          </div>
          <div className="card p-5">
            <p className="label">Recording consent</p>
            <ul className="mt-3 space-y-2.5">
              {present.map((p) => (
                <li key={p._id} className="flex items-center gap-2.5 text-sm">
                  <Avatar name={p.name} color={p.avatarColor} size={22} />
                  <span className="flex-1 truncate">{p.name}</span>
                  {consented.has(p._id) ? <Check className="size-4 text-lime" aria-label="agreed" /> : <Loader2 className="size-3.5 text-faint animate-spin" aria-label="waiting" />}
                </li>
              ))}
            </ul>
            <p className="text-xs text-faint mt-4 leading-relaxed">Only the teacher’s audio is recorded, and only after everyone here agrees.</p>
          </div>
        </aside>
      </div>

      <div className="fixed bottom-5 left-1/2 -translate-x-1/2 lg:left-[calc(50%-160px)] z-30">
        <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="flex items-center gap-2 rounded-2xl border border-line-strong bg-panel/95 backdrop-blur p-2 shadow-2xl shadow-black/60">
          <button onClick={onMute} aria-pressed={muted} aria-label={muted ? 'Unmute' : 'Mute'}
            className={cx('size-11 rounded-xl flex items-center justify-center cursor-pointer transition-colors', muted ? 'bg-coral/15 text-coral' : 'bg-white/[0.06] hover:bg-white/10')}>
            {muted ? <MicOff className="size-5" /> : <Mic className="size-5" />}
          </button>
          {mock && onEnd && (
            <>
              <input ref={fileRef} type="file" accept="audio/*,video/webm" className="hidden" onChange={(e) => onFile(e.target.files?.[0] ?? null)} />
              <button onClick={() => fileRef.current?.click()} className={cx('h-11 px-3.5 rounded-xl flex items-center gap-2 text-sm cursor-pointer transition-colors', file ? 'bg-lime/10 text-lime' : 'bg-white/[0.06] hover:bg-white/10')}>
                <Upload className="size-4" /> <span className="max-w-28 truncate">{file ? file.name : 'Upload audio'}</span>
              </button>
            </>
          )}
          {onEnd && (
            <Button onClick={onEnd} loading={ending} className="h-11 rounded-xl" disabled={!info.allConsented}>
              {!ending && <Square className="size-3.5 fill-current" />} End session
            </Button>
          )}
          <button onClick={onLeave} aria-label="Leave room" className="size-11 rounded-xl flex items-center justify-center bg-coral text-ink hover:bg-[#f48477] cursor-pointer">
            <PhoneOff className="size-5" />
          </button>
        </motion.div>
      </div>
    </div>
  );
}

/* ---------- consent gate ---------- */
function ConsentGate({ onAgree, onLeave, teacher }: { onAgree: () => Promise<void>; onLeave: () => void; teacher: string }) {
  const [loading, setLoading] = useState(false);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <motion.div initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} role="dialog" aria-modal="true" aria-label="Recording consent" className="card bg-panel max-w-md w-full p-7">
        <div className="size-11 rounded-xl bg-lime/10 text-lime flex items-center justify-center"><ShieldCheck className="size-5" /></div>
        <h2 className="font-serif text-3xl mt-5">Before we start</h2>
        <p className="text-sm text-dim mt-2 leading-relaxed">
          This session records <span className="text-chalk">{teacher}</span>’s audio so it can be transcribed into a teach-back report for the circle. Recording begins only after everyone in the room agrees.
        </p>
        <div className="mt-7 flex gap-2">
          <Button variant="secondary" className="flex-1" onClick={onLeave}>Leave</Button>
          <Button className="flex-1" loading={loading} onClick={async () => { setLoading(true); await onAgree().finally(() => setLoading(false)); }} autoFocus>I agree to recording</Button>
        </div>
      </motion.div>
    </div>
  );
}

/* ---------- page ---------- */
export default function Room() {
  const { id } = useParams();
  const { user } = useAuth();
  const nav = useNavigate();
  const toast = useToast();
  const [info, setInfo] = useState<Info | null>(null);
  const [conn, setConn] = useState<Conn | null>(null);
  const [error, setError] = useState('');
  const [ending, setEnding] = useState(false);
  const [muted, setMuted] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const left = useRef(false);

  const refresh = useCallback(() => api<Info>(`/sessions/${id}`).then(setInfo).catch((e) => setError(e.message)), [id]);
  useEffect(() => {
    api<Conn>(`/sessions/${id}/join`, { method: 'POST' }).then((c) => { setConn(c); refresh(); }).catch((e) => setError(e.message));
    const bye = () => { if (!left.current) fetch(`/api/sessions/${id}/leave`, { method: 'POST', keepalive: true, headers: { Authorization: `Bearer ${localStorage.getItem('algocircles.token')}` } }); };
    window.addEventListener('pagehide', bye);
    return () => { window.removeEventListener('pagehide', bye); };
  }, [id, refresh]);
  useInterval(refresh, conn && !ending ? 2500 : null);

  const meId = user!.id;
  const iConsented = !!info?.session.consents.map(String).includes(meId);
  const isTeacher = info?.session.teacher._id === meId;
  const canEnd = !!info && (isTeacher || info.myRole === 'owner');

  const leave = useCallback(async () => {
    left.current = true;
    await api(`/sessions/${id}/leave`, { method: 'POST' }).catch(() => {});
    nav(info ? `/circles/${idOf(info.session.circle as never)}` : '/app');
  }, [id, info, nav]);

  const end = useCallback(async (blob: Blob | null) => {
    setEnding(true);
    try {
      const form = new FormData();
      if (blob) form.append('audio', blob instanceof File ? blob : new File([blob], 'teacher.webm', { type: blob.type || 'audio/webm' }));
      const r = await api<{ reportId: string }>(`/sessions/${id}/end`, { form });
      left.current = true;
      toast('Session ended. Generating the report…');
      nav(`/reports/${r.reportId}`);
    } catch (e) { toast((e as Error).message, 'error'); setEnding(false); }
  }, [id, nav, toast]);

  if (error) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center text-center px-6">
        <p className="label">Can’t join</p>
        <h1 className="font-serif text-4xl mt-3">{error}</h1>
        <Link to="/app" className="mt-8"><Button variant="secondary">Back home</Button></Link>
      </div>
    );
  }
  if (!info || !conn) return <div className="min-h-dvh flex items-center justify-center"><Loader2 className="size-6 animate-spin text-dim" /></div>;

  const gate = !iConsented && <ConsentGate teacher={isTeacher ? 'your' : info.session.teacher.name} onLeave={leave}
    onAgree={() => api(`/sessions/${id}/consent`, { method: 'POST' }).then(refresh)} />;

  if (conn.mock) return <MockRoom info={info} meId={meId} muted={muted} setMuted={setMuted} leave={leave} canEnd={canEnd} ending={ending} end={end} file={file} setFile={setFile} gate={gate} />;

  return (
    <LiveKitRoom serverUrl={conn.url} token={conn.token} connect audio video={false} onError={(e) => toast(e.message, 'error')}>
      <RoomAudioRenderer />
      <LiveRoom info={info} meId={meId} leave={leave} canEnd={canEnd} isTeacher={!!isTeacher} ending={ending} end={end} gate={gate} />
    </LiveKitRoom>
  );
}

function MockRoom(p: { info: Info; meId: string; muted: boolean; setMuted: (m: boolean) => void; leave: () => void; canEnd: boolean; ending: boolean; end: (b: Blob | null) => void; file: File | null; setFile: (f: File | null) => void; gate: ReactNode }) {
  const tiles = useMockTiles(p.info.members, p.meId, p.muted, p.info.session.teacher._id);
  return (
    <>
      <Chrome info={p.info} tiles={tiles} meId={p.meId} muted={p.muted} onMute={() => p.setMuted(!p.muted)} onLeave={p.leave}
        onEnd={p.canEnd ? () => p.end(p.file) : null} ending={p.ending} recording={false} mock file={p.file} onFile={p.setFile} />
      {p.gate}
    </>
  );
}

function LiveRoom(p: { info: Info; meId: string; leave: () => void; canEnd: boolean; isTeacher: boolean; ending: boolean; end: (b: Blob | null) => void; gate: ReactNode }) {
  const { localParticipant, isMicrophoneEnabled, microphoneTrack } = useLocalParticipant();
  const { recording, stop } = useTeacherRecorder(microphoneTrack?.track?.mediaStreamTrack, p.isTeacher && p.info.allConsented);
  return (
    <>
      <LiveTiles members={p.info.members}>
        {(tiles) => (
          <Chrome info={p.info} tiles={tiles} meId={p.meId} muted={!isMicrophoneEnabled} onMute={() => localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled)}
            onLeave={p.leave} onEnd={p.canEnd ? async () => p.end(await stop()) : null} ending={p.ending} recording={recording} mock={false} file={null} onFile={() => {}} />
        )}
      </LiveTiles>
      {p.gate}
    </>
  );
}
