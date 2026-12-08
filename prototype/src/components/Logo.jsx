export default function Logo() {
  return (
    <span className="logo">
      <span className="logo-mark" aria-hidden="true">
        <svg viewBox="0 0 32 32" width="22" height="22">
          <circle cx="16" cy="16" r="7" fill="none" stroke="#fff" strokeWidth="3" />
          <circle cx="16" cy="16" r="2.4" fill="#fff" />
        </svg>
      </span>
      <span className="logo-text">
        <b>AlgoCircles</b>
        <small>student prototype</small>
      </span>
    </span>
  );
}
