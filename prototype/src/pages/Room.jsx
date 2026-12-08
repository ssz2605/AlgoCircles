import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Avatar from '../components/Avatar';
import Badge from '../components/Badge';
import Caption from '../components/Caption';
import useFillIn from '../hooks/useFillIn';
import { person } from '../data/members';

const order = ['riya', 'aarav', 'meera', 'sahil', 'kabir'];
const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

export default function Room() {
  const navigate = useNavigate();
  const [secs, setSecs] = useState(12 * 60 + 41);
  const [muted, setMuted] = useState(false);
  const [hand, setHand] = useState(false);
  const [ending, setEnding] = useState(false);
  const consent = useFillIn(250);

  useEffect(() => {
    const id = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!ending) return undefined;
    const id = setTimeout(() => navigate('/reports/course-schedule'), 2200);
    return () => clearTimeout(id);
  }, [ending, navigate]);

  return (
    <div className="page-inner">
      <div className="between">
        <Badge variant="green" dot>Graphs circle · live</Badge>
        <span className="rec"><i /> REC <b>{fmt(secs)}</b></span>
      </div>

      <div className="room mt">
        <div className="tiles">
          {order.map((id, i) => {
            const p = person(id);
            const teacher = id === 'riya';
            const you = id === 'aarav';
            return (
              <div key={id} className={`tile ${teacher ? 'tile-teacher' : ''}`} style={{ animationDelay: `${i * 70}ms` }}>
                {teacher && <span className="tile-badge">Teacher</span>}
                {you && hand && <span className="tile-hand" title="Hand raised">✋</span>}
                {you && muted && <span className="tile-muted" title="Muted">🔇</span>}
                <Avatar person={p} size={68} speaking={teacher} />
                <span className="tile-name">{p.name}{you && ' (you)'}</span>
              </div>
            );
          })}
          <div className="tile tile-consent" style={{ animationDelay: '350ms' }}>
            <span>All agreed to recording</span>
            <div className="pbar-track"><div className="pbar-fill pbar-green" style={{ width: consent ? '100%' : '0%' }} /></div>
          </div>
        </div>

        <aside className="panel card">
          <p className="muted small">Pinned problem</p>
          <h3>Course Schedule</h3>
          <Badge variant="outline">Graphs · Medium</Badge>
          <p className="muted">Riya explains cycle detection with DFS. The others ask questions.</p>
          <div className="status-box">
            <b>Transcribing audio<span className="dots" /></b>
            <span>Building the teach-back report</span>
          </div>
        </aside>
      </div>

      <div className="controls">
        <button className={`pill-btn ${muted ? 'on' : ''}`} data-demo="mute" aria-pressed={muted} onClick={() => setMuted((m) => !m)}>{muted ? 'Unmute' : 'Mute'}</button>
        <button className={`pill-btn ${hand ? 'on' : ''}`} data-demo="raise-hand" aria-pressed={hand} onClick={() => setHand((h) => !h)}>{hand ? 'Lower hand' : 'Raise hand'}</button>
        <button className="btn btn-red btn-sm" data-demo="end-session" onClick={() => setEnding(true)} disabled={ending}>End session</button>
      </div>
      <Caption>Each person has their own audio track, so the AI knows who spoke.</Caption>

      {ending && (
        <div className="modal-back" role="status">
          <div className="card modal ending">
            <span className="spinner" />
            <h3>Building the teach-back report</h3>
            <p className="muted">Transcribing each audio track…</p>
          </div>
        </div>
      )}
    </div>
  );
}
