import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Mic, ShieldCheck, Sparkles, Users } from 'lucide-react';
import Logo from '../components/Logo';
import { Avatar, Button, ScoreRing } from '../components/ui';
import SubScores from '../components/SubScores';
import { useAuth } from '../lib/auth';

const PEOPLE = [
  { name: 'Aisha Khan', c: '#C8F169' }, { name: 'Ben Ortiz', c: '#8EC5FF' }, { name: 'Chen Wei', c: '#F2B655' },
  { name: 'Dev Patel', c: '#F07163' }, { name: 'Mira Sol', c: '#D9B8FF' },
];

function Orbit() {
  const R = 150;
  return (
    <div className="relative mx-auto size-[340px] sm:size-[400px]" aria-hidden>
      <svg className="absolute inset-0 size-full" viewBox="0 0 400 400">
        <circle cx="200" cy="200" r={R} fill="none" stroke="rgb(255 255 255 / 0.22)" strokeDasharray="1 8" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="200" cy="200" r={R - 58} fill="none" stroke="rgb(255 255 255 / 0.05)" />
      </svg>
      <motion.div className="absolute inset-0" animate={{ rotate: 360 }} transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}>
        {PEOPLE.map((p, i) => {
          const a = (i / PEOPLE.length) * Math.PI * 2 - Math.PI / 2;
          return (
            <motion.div key={p.name} className="absolute" style={{ left: `calc(50% + ${Math.cos(a) * R * 0.95}px - 22px)`, top: `calc(50% + ${Math.sin(a) * R * 0.95}px - 22px)` }}
              animate={{ rotate: -360 }} transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}>
              <Avatar name={p.name} color={p.c} size={44} />
            </motion.div>
          );
        })}
      </motion.div>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="relative">
          {[0, 1, 2].map((i) => (
            <motion.span key={i} className="absolute inset-0 rounded-full border border-lime/50"
              animate={{ scale: [1, 1.9], opacity: [0.6, 0] }} transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.8, ease: 'easeOut' }} />
          ))}
          <span className="size-[72px] rounded-full bg-lime text-ink flex items-center justify-center"><Mic className="size-7" /></span>
        </div>
        <span className="mt-4 label text-lime!">you, teaching</span>
      </div>
    </div>
  );
}

const STEPS = [
  { icon: Users, title: 'Form a circle', body: 'Four to six people, one goal, a weekly target. You approve everyone who joins.' },
  { icon: Mic, title: 'Teach it back', body: 'One person explains a problem in a live voice room. Everyone else listens and pokes holes.' },
  { icon: Sparkles, title: 'See what you skipped', body: 'The explanation is transcribed and reviewed: scores, gaps, and two problems to try next.' },
];

export default function Landing() {
  const { user } = useAuth();
  return (
    <div className="min-h-dvh overflow-x-hidden">
      <header className="mx-auto max-w-6xl flex items-center justify-between px-5 sm:px-8 h-16">
        <Logo />
        <nav className="flex items-center gap-1 sm:gap-2">
          <a href="#how" className="hidden sm:inline px-3 py-2 text-sm text-dim hover:text-chalk">How it works</a>
          <a href="#report" className="hidden sm:inline px-3 py-2 text-sm text-dim hover:text-chalk">The report</a>
          {user ? (
            <Link to="/app"><Button size="sm">Open app <ArrowRight className="size-3.5" /></Button></Link>
          ) : (
            <>
              <Link to="/login" className="px-3 py-2 text-sm text-dim hover:text-chalk">Log in</Link>
              <Link to="/signup"><Button size="sm">Get started</Button></Link>
            </>
          )}
        </nav>
      </header>

      <section className="relative">
        <div className="absolute inset-0 dots [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" aria-hidden />
        <div className="relative mx-auto max-w-6xl px-5 sm:px-8 pt-12 sm:pt-20 pb-20 grid lg:grid-cols-[1.1fr_1fr] gap-12 items-center">
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
            <p className="label mb-6 flex items-center gap-2"><span className="size-1.5 rounded-full bg-lime" /> study circles for DSA</p>
            <h1 className="font-serif text-[56px] sm:text-[80px] leading-[0.95]">
              Teach it back.<br /><em className="text-lime">Actually</em> learn it.
            </h1>
            <p className="mt-6 text-lg text-dim max-w-md leading-relaxed">
              Solving a problem isn’t the same as understanding it. Explain it out loud to a small circle of peers, and find out exactly what you skipped.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link to={user ? '/app' : '/signup'}><Button className="h-11 px-5">Start a circle <ArrowRight className="size-4" /></Button></Link>
              <a href="#report"><Button variant="secondary" className="h-11 px-5">See a sample report</Button></a>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.1 }}>
            <Orbit />
          </motion.div>
        </div>
      </section>

      <section id="how" className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 py-20">
          <p className="label">How it works</p>
          <h2 className="font-serif text-4xl sm:text-5xl mt-3 max-w-xl">Three steps, every week.</h2>
          <div className="mt-12 grid md:grid-cols-3 border border-line rounded-2xl overflow-hidden">
            {STEPS.map((s, i) => (
              <motion.div key={s.title} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                className="p-7 bg-panel border-line [&:not(:last-child)]:border-b md:[&:not(:last-child)]:border-b-0 md:[&:not(:last-child)]:border-r">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm text-faint">0{i + 1}</span>
                  <s.icon className="size-5 text-lime" />
                </div>
                <h3 className="mt-10 text-lg font-medium">{s.title}</h3>
                <p className="mt-2 text-sm text-dim leading-relaxed">{s.body}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section id="report" className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 py-20 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <p className="label">The report</p>
            <h2 className="font-serif text-4xl sm:text-5xl mt-3">Feedback on what you <em>said</em>, not what you meant.</h2>
            <p className="mt-5 text-dim leading-relaxed max-w-md">
              The AI judges only what is in the transcript. If you didn’t say it, it counts as missing, and nothing gets made up. Every report says plainly that it’s a suggestion, not a final judgment.
            </p>
            <ul className="mt-6 space-y-2.5 text-sm text-dim">
              <li className="flex gap-2.5"><ShieldCheck className="size-4 text-lime mt-0.5 shrink-0" /> Nobody is recorded until everyone in the room agrees</li>
              <li className="flex gap-2.5"><ShieldCheck className="size-4 text-lime mt-0.5 shrink-0" /> Only the teacher’s audio is transcribed</li>
            </ul>
          </div>
          <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="card p-6 sm:p-7 rotate-[0.6deg] shadow-2xl shadow-black/40">
            <div className="flex items-center justify-between">
              <div>
                <p className="label">Number of Islands</p>
                <p className="text-sm mt-1">Taught by Aisha · 14 min</p>
              </div>
              <span className="label rounded-full border border-line-strong px-2.5 py-1">sample</span>
            </div>
            <div className="mt-6 grid sm:grid-cols-[auto_1fr] gap-7 items-center">
              <div className="mx-auto"><ScoreRing score={74} size={150} stroke={8} /></div>
              <SubScores compact scores={{ approach: 86, edge_cases: 52, complexity: 64, clarity: 84 }} />
            </div>
            <div className="mt-6 rounded-xl border border-amber/25 bg-amber/[0.06] p-4">
              <p className="label text-amber!">Gap · Space complexity</p>
              <p className="text-sm mt-1.5 text-chalk/90">Said O(1) space, but recursive DFS uses O(m·n) stack in the worst case.</p>
            </div>
            <div className="mt-3 flex items-center justify-between rounded-xl border border-line p-4 text-sm">
              <span>Try next: <span className="text-chalk">Max Area of Island</span></span>
              <ArrowUpRight className="size-4 text-dim" />
            </div>
          </motion.div>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 py-20 text-center">
          <h2 className="font-serif text-5xl sm:text-6xl">Your next explanation <em className="text-lime">starts here</em>.</h2>
          <Link to={user ? '/app' : '/signup'} className="inline-block mt-8"><Button className="h-11 px-6">Get started, it’s free <ArrowRight className="size-4" /></Button></Link>
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 h-16 flex items-center justify-between text-xs text-faint">
          <span>AlgoCircles · built for people who learn by explaining</span>
          <span className="font-mono">v0.1</span>
        </div>
      </footer>
    </div>
  );
}
