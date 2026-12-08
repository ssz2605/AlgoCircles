import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="empty card">
      <h2>Page not found</h2>
      <p className="muted">That route does not exist in this prototype.</p>
      <Link className="btn btn-red" to="/">Back home</Link>
    </div>
  );
}
