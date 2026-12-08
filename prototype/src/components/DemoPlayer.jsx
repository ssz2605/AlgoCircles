import { useRef } from 'react';
import { DEMO_LENGTH } from '../data/demo';
import { useDemo } from '../context/DemoContext';

const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s) % 60).padStart(2, '0')}`;

export default function DemoPlayer() {
  const d = useDemo();
  const bar = useRef(null);
  if (!d.active) return null;

  const seek = (e) => {
    const r = bar.current.getBoundingClientRect();
    d.seek(Math.max(0, Math.min(DEMO_LENGTH - 0.2, ((e.clientX - r.left) / r.width) * DEMO_LENGTH)));
  };

  return (
    <>
      <div className="demo-edge" aria-hidden="true" />
      {d.caption && <p className="demo-caption" key={d.caption}>{d.caption}</p>}
      <div className={`demo-bar ${d.clean ? 'clean' : ''}`} role="group" aria-label="Demo controls">
        <button className="pill-btn" onClick={d.toggle}>{d.playing ? 'Pause' : 'Play'}</button>
        <button className="pill-btn" onClick={d.restart}>Restart</button>
        <div className="demo-track" ref={bar} onClick={seek} role="slider" aria-label="Demo progress" aria-valuemin={0} aria-valuemax={DEMO_LENGTH} aria-valuenow={Math.round(d.t)}>
          <div className="demo-fill" style={{ width: `${(d.t / DEMO_LENGTH) * 100}%` }} />
        </div>
        <span className="demo-time">{fmt(d.t)}</span>
        <button className="pill-btn" onClick={d.toggleClean}>{d.clean ? 'Show controls' : 'Clean mode'}</button>
        <button className="pill-btn" onClick={d.stop} aria-label="Exit demo">Exit</button>
      </div>
    </>
  );
}
