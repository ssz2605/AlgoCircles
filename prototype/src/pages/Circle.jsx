import { Link, useNavigate, useParams } from 'react-router-dom';
import Avatar from '../components/Avatar';
import Badge from '../components/Badge';
import Card from '../components/Card';
import Caption from '../components/Caption';
import { person } from '../data/members';
import { seatsTaken, useStore } from '../context/StoreContext';
import { useState } from 'react';

export default function Circle() {
  const { id } = useParams();
  const { circles, approve, decline } = useStore();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const c = circles.find((x) => x.id === id);

  if (!c) {
    return (
      <div className="empty card">
        <h2>Circle not found</h2>
        <p className="muted">It may have been removed. Head back to your circles.</p>
        <Link className="btn btn-red" to="/circles">My Circles</Link>
      </div>
    );
  }

  const taken = seatsTaken(c);
  const copy = async () => {
    try { await navigator.clipboard.writeText(c.invite); } catch { /* ignore */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="page-inner">
      <Badge variant="green" dot>{c.name} · {c.perWeek} sessions a week</Badge>
      <div className="grid-2 mt">
        <Card className="pad-lg">
          <h2 className="card-title">Members <small>{taken} of {c.seats} seats</small></h2>
          <ul className="list">
            {c.members.map((mid) => {
              const p = person(mid);
              return (
                <li key={mid} className="row">
                  <Avatar person={p} online={p.online} />
                  <span className="row-name">{p.name}</span>
                  {mid === c.creator && <Badge variant="outline">creator</Badge>}
                </li>
              );
            })}
            {c.requests.filter((r) => r.status !== 'declined').map((r) => {
              const p = person(r.id);
              const done = r.status === 'approved';
              return (
                <li key={r.id} className={`row request ${done ? 'is-approved' : ''}`}>
                  <Avatar person={p} />
                  <span className="row-name">{p.name} wants to join</span>
                  {done ? (
                    <Badge variant="green" dot>Approved</Badge>
                  ) : (
                    <span className="row-actions">
                      <button className="btn btn-ghost btn-sm" onClick={() => decline(c.id, r.id)}>Decline</button>
                      <button className="btn btn-red btn-sm" data-demo="approve" onClick={() => approve(c.id, r.id)} disabled={taken >= c.seats}>Approve</button>
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
          {c.members.length === 1 && c.requests.length === 0 && (
            <p className="muted small">Just you so far. Share the invite link and approve requests as they arrive.</p>
          )}
          <div className="invite invite-inline">
            <code>{c.invite}</code>
            <button className="btn btn-green btn-sm" onClick={copy}>{copied ? 'Copied ✓' : 'Copy invite'}</button>
          </div>
        </Card>

        <Card className="pad-lg col">
          <h2 className="card-title">Sessions</h2>
          {c.sessions.length === 0 ? (
            <p className="muted">No sessions yet. Start the first one and pin a problem.</p>
          ) : (
            <ul className="timeline">
              {c.sessions.map((s) => (
                <li key={s.id}>
                  <b>{s.when}</b>
                  <span>
                    {s.problem}
                    {s.teacher && <> · teacher: {person(s.teacher).name}</>}
                    {s.score != null && <> · score {s.score}</>}
                    {s.reportId && <> · <Link to={`/reports/${s.reportId}`} className="inline-link">report</Link></>}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <div className="push">
            <button className="btn btn-red" data-demo="start-session" onClick={() => navigate('/room/live')}>Start session</button>
          </div>
        </Card>
      </div>
      <Caption>The creator decides who joins. No strangers.</Caption>
    </div>
  );
}
