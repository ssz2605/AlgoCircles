import { useDemo } from '../context/DemoContext';

export default function DemoCursor() {
  const { active, cursor } = useDemo();
  if (!active || !cursor.visible) return null;
  return (
    <div className="fake-cursor" style={{ transform: `translate(${cursor.x}px, ${cursor.y}px)` }} aria-hidden="true">
      {cursor.click > 0 && <i className="ripple" key={cursor.click} />}
      <svg width="26" height="26" viewBox="0 0 24 24">
        <path d="M5 3l14 8-6 1.6L9.6 19z" fill="#fff" stroke="#1b2236" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
