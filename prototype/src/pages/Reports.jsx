import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Card from '../components/Card';
import ProgressBar from '../components/ProgressBar';
import { reports } from '../data/reports';
import { person } from '../data/members';

const topicsAll = ['All', ...new Set(reports.map((r) => r.topic))];

export default function Reports() {
  const [topic, setTopic] = useState('All');
  const list = useMemo(() => reports.filter((r) => topic === 'All' || r.topic === topic), [topic]);
  const avg = Math.round(list.reduce((a, r) => a + r.score, 0) / (list.length || 1));
  const best = list.reduce((a, r) => (r.score > a.score ? r : a), list[0]);

  return (
    <div className="page-inner">
      <div className="page-head">
        <div>
          <h1 className="h1">Teach-back <span className="grad-text">Reports</span></h1>
          <p className="muted">Every explanation, checked. An AI suggestion, not a final judgment.</p>
        </div>
        <div className="tabs" role="tablist">
          {topicsAll.map((t) => (
            <button key={t} role="tab" aria-selected={topic === t} className={topic === t ? 'on' : ''} onClick={() => setTopic(t)}>{t}</button>
          ))}
        </div>
      </div>
      <div className="grid-3 mt">
        <Card className="stat"><div className="stat-num grad-text">{list.length}</div><p>reports</p></Card>
        <Card className="stat"><div className="stat-num grad-text">{avg}</div><p>average score</p></Card>
        <Card className="stat"><div className="stat-num grad-text">{best?.score}</div><p>best: {best?.title}</p></Card>
      </div>
      <div className="stack mt">
        {list.map((r) => (
          <Card as={Link} to={`/reports/${r.id}`} hover key={r.id} className="report-row">
            <span className="mini-score big">{r.score}</span>
            <div className="grow">
              <b>{r.title}</b>
              <p className="muted small">{r.topic} · {r.difficulty} · teacher: {person(r.teacher).name} · {r.date}</p>
              <ProgressBar value={r.score} />
            </div>
            <span className="chev" aria-hidden="true">→</span>
          </Card>
        ))}
      </div>
    </div>
  );
}
