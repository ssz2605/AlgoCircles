import { Link } from 'react-router-dom';
import { Button } from '../components/ui';

export default function NotFound() {
  return (
    <div className="min-h-dvh dots flex flex-col items-center justify-center text-center px-6">
      <p className="label">404</p>
      <h1 className="font-serif text-5xl mt-3">Nothing written here.</h1>
      <p className="text-dim mt-2">The page you’re looking for was erased, or never existed.</p>
      <Link to="/" className="mt-8"><Button variant="secondary">Back to start</Button></Link>
    </div>
  );
}
