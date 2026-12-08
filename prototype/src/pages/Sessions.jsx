import { useState } from 'react';
import { Link } from 'react-router-dom';
import Avatar from '../components/Avatar';
import Badge from '../components/Badge';
import Card from '../components/Card';
import { person } from '../data/members';
import { sessions } from '../data/sessions';
import { reportById } from '../data/reports';

const tabs = [['all', 'All'], ['upcoming', 'Upcoming'], ['done', 'Past']];

export default function Sessions() {
  const [tab, setTab] = useState('all');
  const list = sessions.filter((s) => (tab === 'all' ? true : tab === 'upcoming' ? s.status !== 'done' : s.status === 'done'));
  return (
    <div className="page-inner">
      <div className="page-head">
        <div>
          <h1 className="h1"><span className="grad-text">Sessions</span></h1>
          <p className="muted">{sessions.filter((s) => s.status === 'done').length} taught back · {sessions.filter((s) => s.status !== 'done').length} coming up</p>
        </div>
        <div className="tabs" role="tablist">
          {tabs.map(([k, l]) => (
            <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>
          ))}
        </div>
      </div>
      <div className="stack mt">
        {list.map((s) => {
          const t = person(s.teacher);
          const rep = s.reportId && reportById(s.reportId);
          return (
            <Card key={s.id} hover className="session-row">
              <Avatar person={t} size={44} speaking={s.status === 'live'} />
              <div className="grow">
                <b>{s.problem}</b>
                <p className="muted small">{s.circle} · {s.tag} · teacher: {t.name}</p>
              </div>
              <div className="session-meta">
                {s.status === 'live' && <Badge variant="red" dot>Live</Badge>}
                <span className="small muted">{s.when}</span>
              </div>
              {rep && <span className="mini-score">{rep.score}</span>}
              {s.status === 'live' && <Link className="btn btn-red btn-sm" to="/room/live">Join room</Link>}
              {s.status === 'upcoming' && <Link className="btn btn-green-outline btn-sm" to={`/circles/${s.circleId}`}>Open circle</Link>}
              {s.status === 'done' && <Link className="btn btn-ghost btn-sm" to={`/reports/${s.reportId}`}>View report</Link>}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
