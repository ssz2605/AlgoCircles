import { Link } from 'react-router-dom';
import Avatar from '../components/Avatar';
import Badge from '../components/Badge';
import Card from '../components/Card';
import { me, person } from '../data/members';
import { reports } from '../data/reports';
import { sessions } from '../data/sessions';
import { seatsTaken, useStore } from '../context/StoreContext';

export default function Dashboard() {
  const { circles, openNewCircle } = useStore();
  const mine = reports.filter((r) => r.teacher === me.id);
  const avg = Math.round(reports.reduce((a, r) => a + r.score, 0) / reports.length);
  const trend = [...reports].reverse().slice(-8);
  const live = sessions.find((s) => s.status === 'live');
  const upcoming = sessions.filter((s) => s.status === 'upcoming').slice(0, 2);
  const tiles = [
    ['Circles', circles.length], ['Sessions taught', mine.length], ['Avg teach-back score', avg], ['Day streak', 12],
  ];
  return (
    <div className="page-inner">
      <div className="page-head">
        <div>
          <h1 className="h1">Hi {me.name}, <span className="grad-text">keep teaching.</span></h1>
          <p className="muted">Here is where your circles stand this week.</p>
        </div>
        <button className="btn btn-red" onClick={openNewCircle}>+ New circle</button>
      </div>

      <div className="grid-4 mt">
        {tiles.map(([l, v]) => (
          <Card key={l} className="stat"><div className="stat-num grad-text">{v}</div><p>{l}</p></Card>
        ))}
      </div>

      <div className="grid-2 mt">
        <Card className="pad-lg">
          <h2 className="card-title">Happening now</h2>
          {live && (
            <div className="row live-row">
              <Avatar person={person(live.teacher)} size={44} speaking />
              <div className="grow"><b>{live.problem}</b><p className="muted small">{live.circle} · teacher: {person(live.teacher).name}</p></div>
              <Link className="btn btn-red btn-sm" to="/room/live">Join</Link>
            </div>
          )}
          <h3 className="sub-title">Coming up</h3>
          <ul className="list">
            {upcoming.map((s) => (
              <li key={s.id} className="row">
                <div className="grow"><b>{s.problem}</b><p className="muted small">{s.circle} · {s.when}</p></div>
                <Badge variant="outline">{person(s.teacher).name} teaches</Badge>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="pad-lg">
          <h2 className="card-title">Score trend <small>last {trend.length} reports</small></h2>
          <div className="trend" role="img" aria-label="Bar chart of recent teach-back scores">
            {trend.map((r, i) => (
              <Link to={`/reports/${r.id}`} key={r.id} className="trend-col" title={`${r.title}: ${r.score}`}>
                <span>{r.score}</span>
                <i style={{ height: `${r.score}%`, animationDelay: `${i * 70}ms` }} />
              </Link>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid-2 mt">
        <Card className="pad-lg">
          <div className="between"><h2 className="card-title">Your circles</h2><Link className="inline-link" to="/circles">All</Link></div>
          <ul className="list">
            {circles.map((c) => (
              <li key={c.id} className="row">
                <div className="grow"><Link to={`/circles/${c.id}`}><b>{c.name}</b></Link><p className="muted small">{seatsTaken(c)} of {c.seats} seats · week {c.week} of {c.weeks}</p></div>
                <Badge variant="outline">{c.topic}</Badge>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="pad-lg">
          <div className="between"><h2 className="card-title">Latest reports</h2><Link className="inline-link" to="/reports">All</Link></div>
          <ul className="list">
            {reports.slice(0, 4).map((r) => (
              <li key={r.id} className="row">
                <span className="mini-score">{r.score}</span>
                <div className="grow"><Link to={`/reports/${r.id}`}><b>{r.title}</b></Link><p className="muted small">{person(r.teacher).name} · {r.date}</p></div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
