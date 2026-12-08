import { Link } from 'react-router-dom';
import Avatar from '../components/Avatar';
import Badge from '../components/Badge';
import Card from '../components/Card';
import ProgressBar from '../components/ProgressBar';
import { person } from '../data/members';
import { seatsTaken, useStore } from '../context/StoreContext';

export default function Circles() {
  const { circles, openNewCircle } = useStore();
  return (
    <div className="page-inner">
      <div className="page-head">
        <div>
          <h1 className="h1">My <span className="grad-text">Circles</span></h1>
          <p className="muted">{circles.length} circles · invite-only, max 6 seats each</p>
        </div>
        <button className="btn btn-red" onClick={openNewCircle}>+ New circle</button>
      </div>
      <div className="grid-3 mt">
        {circles.map((c) => {
          const taken = seatsTaken(c);
          const pending = c.requests.filter((r) => r.status === 'pending').length;
          const next = c.sessions.find((s) => s.status === 'upcoming');
          return (
            <Card as={Link} to={`/circles/${c.id}`} hover key={c.id} className="circle-card">
              <div className="between">
                <Badge variant="outline">{c.topic}</Badge>
                {pending > 0 && <Badge variant="amber">{pending} request{pending > 1 ? 's' : ''}</Badge>}
              </div>
              <h3>{c.name}</h3>
              <p className="muted small">{c.perWeek} sessions a week · {c.weeks} weeks</p>
              <div className="avatars">
                {[...c.members].slice(0, 6).map((m) => <Avatar key={m} person={person(m)} size={34} />)}
              </div>
              <ProgressBar value={Math.round((taken / c.seats) * 100)} label={`${taken} of ${c.seats} seats`} />
              <p className="small next-line">
                {next ? <>Next: <b>{next.problem}</b> · {next.when}</> : 'No session scheduled yet'}
              </p>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
