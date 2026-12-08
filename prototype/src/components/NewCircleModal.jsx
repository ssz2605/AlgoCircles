import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { topics } from '../data/stats';

const makeInvite = (name) => {
  const slug = (name || 'circle').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24) || 'circle';
  return `https://algocircles.app/join/${slug}-${Math.random().toString(36).slice(2, 6)}`;
};
const blank = { name: '', topic: 'Graphs', perWeek: 3, weeks: 4, time: '21:00', seats: 6, invite: '' };

export default function NewCircleModal() {
  const { modalOpen, closeNewCircle, addCircle } = useStore();
  const navigate = useNavigate();
  const [f, setF] = useState(blank);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!modalOpen) return undefined;
    setF(blank); setCopied(false); setError('');
    const onKey = (e) => e.key === 'Escape' && closeNewCircle();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalOpen, closeNewCircle]);

  if (!modalOpen) return null;
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.type === 'range' || e.target.type === 'number' ? Number(e.target.value) : e.target.value }));

  const copy = async () => {
    try { await navigator.clipboard.writeText(f.invite); } catch { /* clipboard may be blocked; the link is still visible */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const submit = (e) => {
    e.preventDefault();
    if (!f.name.trim()) { setError('Give your circle a name.'); return; }
    const id = `c-${Date.now().toString(36)}`;
    const invite = f.invite || makeInvite(f.name);
    addCircle({
      id, name: f.name.trim(), topic: f.topic, perWeek: f.perWeek, weeks: f.weeks, seats: f.seats, time: f.time,
      creator: 'aarav', members: ['aarav'], requests: [], invite, week: 1, sessions: [],
    });
    closeNewCircle();
    navigate(`/circles/${id}`);
  };

  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && closeNewCircle()}>
      <form className="modal card" onSubmit={submit} role="dialog" aria-modal="true" aria-labelledby="nc-title">
        <div className="modal-head">
          <h2 id="nc-title">New circle</h2>
          <button type="button" className="icon-btn" onClick={closeNewCircle} aria-label="Close">✕</button>
        </div>
        <p className="muted">Invite-only. You approve everyone who asks to join. Max 6 seats.</p>

        <label className="field">Circle name
          <input value={f.name} onChange={set('name')} placeholder="e.g. Graphs in 4 weeks" autoFocus />
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}

        <div className="field-row">
          <label className="field">Topic
            <select value={f.topic} onChange={set('topic')}>{topics.map((t) => <option key={t}>{t}</option>)}</select>
          </label>
          <label className="field">Duration (weeks)
            <input type="number" min="1" max="12" value={f.weeks} onChange={set('weeks')} />
          </label>
        </div>
        <div className="field-row">
          <label className="field">Sessions per week
            <select value={f.perWeek} onChange={set('perWeek')}>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}</select>
          </label>
          <label className="field">Usual time
            <input type="time" value={f.time} onChange={set('time')} />
          </label>
        </div>
        <label className="field">Seats: <b>{f.seats}</b> of 6
          <input type="range" min="2" max="6" value={f.seats} onChange={set('seats')} />
        </label>

        <div className="invite">
          {f.invite ? (
            <>
              <code>{f.invite}</code>
              <button type="button" className="btn btn-green btn-sm" onClick={copy}>{copied ? 'Copied ✓' : 'Copy'}</button>
            </>
          ) : (
            <button type="button" className="btn btn-green btn-sm" onClick={() => setF((s) => ({ ...s, invite: makeInvite(s.name) }))}>
              Generate invite link
            </button>
          )}
        </div>

        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={closeNewCircle}>Cancel</button>
          <button type="submit" className="btn btn-red">Create circle →</button>
        </div>
      </form>
    </div>
  );
}
