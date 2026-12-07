import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Logo from '../components/Logo';
import { Button, Input } from '../components/ui';
import { useAuth } from '../lib/auth';

function Shell({ title, sub, children, foot }: { title: string; sub: string; children: React.ReactNode; foot: React.ReactNode }) {
  return (
    <div className="min-h-dvh grid lg:grid-cols-2">
      <div className="flex flex-col px-6 sm:px-12 py-8">
        <Logo />
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="my-auto w-full max-w-sm mx-auto py-12">
          <h1 className="font-serif text-4xl">{title}</h1>
          <p className="text-dim mt-2 text-sm">{sub}</p>
          <div className="mt-8">{children}</div>
          <p className="text-sm text-dim mt-6">{foot}</p>
        </motion.div>
      </div>
      <div className="hidden lg:flex relative border-l border-line dots items-center justify-center overflow-hidden">
        <blockquote className="max-w-md px-10">
          <p className="font-serif text-[40px] leading-[1.1]">“If you can’t explain it simply, you don’t understand it well enough.”</p>
          <footer className="label mt-6">The whole idea behind AlgoCircles</footer>
        </blockquote>
      </div>
    </div>
  );
}

function useSubmit(fn: () => Promise<void>) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const nav = useNavigate();
  const [params] = useSearchParams();
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true); setError('');
    try { await fn(); nav(params.get('next') || '/app', { replace: true }); }
    catch (err) { setError((err as Error).message); }
    finally { setLoading(false); }
  };
  return { loading, error, submit, next: params.get('next') };
}

export function Login() {
  const { login, user } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { loading, error, submit, next } = useSubmit(() => login(email, password));
  if (user) return <Navigate to={next || '/app'} replace />;
  const q = next ? `?next=${encodeURIComponent(next)}` : '';
  return (
    <Shell title="Welcome back." sub="Pick up where your circle left off." foot={<>New here? <Link className="text-chalk underline underline-offset-4" to={`/signup${q}`}>Create an account</Link></>}>
      <form onSubmit={submit} className="space-y-4">
        <Input label="Email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <Input label="Password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p className="text-sm text-coral" role="alert">{error}</p>}
        <Button className="w-full" loading={loading}>Log in <ArrowRight className="size-4" /></Button>
        <button type="button" onClick={() => { setEmail('aisha@demo.dev'); setPassword('demo1234'); }} className="w-full text-xs text-faint hover:text-dim cursor-pointer">
          Use demo account (aisha@demo.dev)
        </button>
      </form>
    </Shell>
  );
}

export function Signup() {
  const { signup, user } = useAuth();
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const { loading, error, submit, next } = useSubmit(() => signup(f.name, f.email, f.password));
  if (user) return <Navigate to={next || '/app'} replace />;
  const q = next ? `?next=${encodeURIComponent(next)}` : '';
  return (
    <Shell title="Start a circle." sub="Small groups. Real explanations. Honest feedback." foot={<>Already have an account? <Link className="text-chalk underline underline-offset-4" to={`/login${q}`}>Log in</Link></>}>
      <form onSubmit={submit} className="space-y-4">
        <Input label="Name" autoComplete="name" required minLength={2} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <Input label="Email" type="email" autoComplete="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        <Input label="Password" type="password" autoComplete="new-password" required minLength={8} hint="At least 8 characters" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
        {error && <p className="text-sm text-coral" role="alert">{error}</p>}
        <Button className="w-full" loading={loading}>Create account <ArrowRight className="size-4" /></Button>
      </form>
    </Shell>
  );
}
