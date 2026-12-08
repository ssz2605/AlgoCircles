# AlgoCircles (student prototype)

**Learn DSA by Teaching It Back with AI-checked Explanations.**
Peer teaching for DSA: small invite-only study circles (max 6 seats). One member explains a problem out loud (the Teacher), the rest ask doubts, and AI checks the explanation and shows what was missed.

Frontend-only prototype. All data is mock/local state (`src/data/`). No backend.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build into dist/
npm run preview    # serve the build
```

Stack: React 18, Vite, React Router 6, plain CSS variables, Poppins (Google Fonts, needs internet; falls back to system fonts).

> `package.json` overrides `rollup` with `@rollup/wasm-node`. This avoids the native rollup binary, which some locked-down Windows machines (Application Control) refuse to load. It works the same everywhere.

## Routes

| Route | Screen |
|---|---|
| `/` | Landing hero + "Peer teaching, measured." stats |
| `/dashboard` | Stats, live session, upcoming, score trend, circles, latest reports |
| `/circles` | All circles; `/circles/:id` circle page (members, approve a join request, sessions) |
| `/sessions` | All sessions (live, upcoming, past) with tabs |
| `/room/live` | Live session room (timer, mute, raise hand, end session) |
| `/reports` | All teach-back reports with topic filter; `/reports/:id` report (animated ring, bars, strengths, gaps) |
| `/impact` | Stats section on its own |

"New circle" (navbar and buttons) opens a modal: name, topic, duration, schedule, seats, mock invite link. The created circle is added to My Circles.

## Guided demo

**Watch a session** on the hero starts a 45 s auto-play tour: Hero, Circle, Live room, Report, Stats, with a fake cursor that really clicks (Approve, Mute, Raise hand) and captions. The bottom bar has Pause/Play, Restart, a seekable progress bar, time, **Clean mode** (hides the bar; hover the bottom edge to bring it back) and Exit. It loops. Demo state (e.g. the approved request) resets on every restart.

## Structure

```
src/
  data/        members, circles, sessions, reports, stats, demo timeline
  context/     StoreContext (circles, modal), DemoContext (player, cursor, routing)
  hooks/       useCountUp, useFillIn
  components/  Navbar, Card, Badge, Avatar, ScoreRing, ProgressBar, Logo, Caption,
               NewCircleModal, DemoPlayer, DemoCursor
  pages/       Landing, Impact, Dashboard, Circles, Circle, Sessions, Room, Reports, Report, NotFound
  index.css    design tokens + all styles
```

Figures marked "demo data" are illustrative, not measured.
