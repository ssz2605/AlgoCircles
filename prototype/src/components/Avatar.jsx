export default function Avatar({ person, size = 40, online, speaking = false, className = '' }) {
  return (
    <span
      className={`avatar ${speaking ? 'avatar-speaking' : ''} ${className}`}
      style={{ width: size, height: size, background: person.color, fontSize: size * 0.42 }}
      aria-label={person.name}
    >
      {person.name[0]}
      {online && <i className="avatar-online" style={{ width: size * 0.3, height: size * 0.3 }} />}
    </span>
  );
}
