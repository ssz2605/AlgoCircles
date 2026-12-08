import { useNavigate } from 'react-router-dom';
import Badge from '../components/Badge';
import Impact from './Impact';
import { useDemo } from '../context/DemoContext';
import { useStore } from '../context/StoreContext';

export default function Landing() {
  const demo = useDemo();
  const { openNewCircle } = useStore();
  const navigate = useNavigate();
  return (
    <>
      <section className="hero">
        <span className="chip chip-a" aria-hidden="true">{'{ }'}</span>
        <span className="chip chip-b" aria-hidden="true">{'</>'}</span>
        <span className="chip chip-c" aria-hidden="true">O(n)</span>
        <Badge variant="outline" className="hero-badge">Peer teaching for DSA <b className="grad-text">by AlgoU learners</b></Badge>
        <Badge variant="green" dot>Invite-only study circles</Badge>
        <h1>
          Learn DSA by Teaching It Back<br />
          with <span className="grad-text">AI-checked Explanations</span>
        </h1>
        <p className="lead">
          Small circles. One person explains a problem out loud, the rest ask doubts, and AI shows exactly what the explanation missed.
        </p>
        <div className="cta">
          <button className="btn btn-red btn-lg" data-demo="start-circle" onClick={openNewCircle}>Start a circle →</button>
          <button className="btn btn-green-outline btn-lg" data-demo="watch" onClick={demo.start}>▶ Watch a session</button>
        </div>
        <button className="link-btn" onClick={() => navigate('/reports/course-schedule')}>or see a sample teach-back report</button>
      </section>
      <Impact id="impact-section" />
    </>
  );
}
