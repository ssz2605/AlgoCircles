import { impactStats } from '../data/stats';
import Card from '../components/Card';

export default function Impact({ id }) {
  return (
    <section className="impact" id={id}>
      <h2 className="big-h">Peer teaching, <span className="grad-text">measured.</span></h2>
      <div className="grid-3">
        {impactStats.map((s, i) => (
          <Card key={s.value} hover className="stat" data-demo={`stat-${i}`}>
            <div className="stat-num grad-text">{s.value}</div>
            <p>{s.label}</p>
          </Card>
        ))}
      </div>
      <p className="lead center">Standalone prototype. It can embed into AlgoU with SSO and AlgoPath progress data.</p>
    </section>
  );
}
