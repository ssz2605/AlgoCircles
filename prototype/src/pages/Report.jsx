import { Link, useParams } from 'react-router-dom';
import Badge from '../components/Badge';
import Card from '../components/Card';
import Caption from '../components/Caption';
import ProgressBar from '../components/ProgressBar';
import ScoreRing from '../components/ScoreRing';
import { reportById } from '../data/reports';
import { person } from '../data/members';

export default function Report() {
  const { id } = useParams();
  const r = reportById(id);
  if (!r) {
    return (
      <div className="empty card">
        <h2>Report not found</h2>
        <Link className="btn btn-red" to="/reports">All reports</Link>
      </div>
    );
  }
  return (
    <div className="page-inner" key={r.id}>
      <Badge variant="green" dot>Teach-back report · {r.title}</Badge>
      <p className="muted small mt-s">Teacher: {person(r.teacher).name} · {r.date} · {r.duration} · {r.topic} · {r.difficulty}</p>
      <div className="grid-report mt">
        <Card className="pad-lg score-card">
          <ScoreRing score={r.score} from={r.from} />
          <div className="bars">
            {Object.entries(r.sub).map(([k, v], i) => (
              <ProgressBar key={k} label={k} value={v} delay={400 + i * 180} />
            ))}
          </div>
        </Card>
        <div className="stack">
          <Card className="pad-lg">
            <h3 className="green-t">Strengths</h3>
            <p className="muted">{r.strengths}</p>
          </Card>
          {r.gaps.map((g, i) => (
            <div key={g} className="gap" data-demo={`gap-${i}`} style={{ animationDelay: `${0.5 + i * 0.15}s` }}>
              <b>Gap:</b> {g}
            </div>
          ))}
          <Card className="pad-lg" data-demo="next-up">
            <h3>Next up</h3>
            <p className="muted">{r.next.join(' · ')}</p>
          </Card>
          <p className="muted small">An AI suggestion, not a final judgment.</p>
        </div>
      </div>
      <Caption>Code checkers test the answer. This checks the explanation.</Caption>
    </div>
  );
}
