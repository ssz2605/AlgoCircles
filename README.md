# AlgoCircles

**Teach it back. Actually learn it.**

Most of us have been there: you solve a LeetCode problem, the tests pass, you feel good, and then someone asks *why* it works and you go blank. AlgoCircles is built around that moment. If you can explain a solution out loud to other people, you understand it. If you can't, you've found what you still need to learn.

AlgoCircles is a small study space for people learning data structures and algorithms. You and a few friends form a **circle**. Each session, one person **teaches back** a problem over a live voice call while the others listen and push back. When the call ends, the teacher gets an honest write-up of their explanation: what landed, what they skipped, and two problems to try next.

---

## How it works

**1. Form a circle.** Pick a goal ("Graphs in 4 weeks") and a weekly target, then share the invite link. Circles are capped at six people, and the creator approves everyone who asks to join. It works best with people you'd actually study with.

**2. Teach it back.** Schedule a session, pin a problem (LeetCode, Codeforces, AtCoder, CSES…), and choose who teaches. In the room you get voice, a timer and the pinned problem. Nothing is recorded until **everyone in the room** taps *"I agree to recording"*, and only the teacher's audio is recorded.

**3. Read the report.** When the teacher ends the session, their audio is transcribed and reviewed. The report has:

- an overall score, plus four sub-scores: **approach, edge cases, complexity, clarity**
- **what landed**: specific things the teacher explained well
- **what was skipped**: each gap with what was missed and how to fix it
- **two follow-up problems** that target those gaps
- the full **transcript** with timestamps
- a short confidence note

The reviewer only judges what was actually said. If you didn't say it, it counts as missing, and nothing is invented on your behalf. Every report ends by saying it is *a suggestion, not a final judgment*. Reports can be shared with a private link.

Each circle page also shows who attended this month, so you can see how consistent everyone has been.

## Screenshots

_Add screenshots of the landing page, dashboard, live room and report here._

## Architecture

```mermaid
flowchart LR
  A[Teacher's mic track<br/>recorded in the browser] --> B[Upload on 'End session']
  B --> C[Whisper<br/>speech to text]
  C --> D[Claude<br/>JSON-schema output]
  D --> E{zod validation}
  E -->|valid| F[(Report in MongoDB)]
  E -->|invalid| G[failed: retry button]
  F --> H[Report page polls<br/>pending → processing → ready]
```

| Layer | Stack |
|---|---|
| Client | React, Vite, TypeScript, Tailwind v4, Framer Motion, lucide-react |
| Server | Node, Express, MongoDB (Mongoose), JWT auth, zod validation |
| Voice | LiveKit (`livekit-client`, `@livekit/components-react`), audio only |
| Transcription | OpenAI Whisper (`whisper-1`, timestamped segments) |
| Report | Anthropic API, model from `ANTHROPIC_MODEL` (default `claude-opus-5-5`) |

```
AlgoCircles/
├── client/    React app: landing, dashboard, circle, room, report
├── server/    Express API, models, report pipeline, seed script
└── eval/      compare AI scores against your own scores
```

## Run it in 5 minutes

You need **Node 20+**. You don't need any API keys or a database.

```bash
git clone https://github.com/ssz2605/AlgoCircles.git
cd AlgoCircles
npm install
cp server/.env.example server/.env
npm run dev
```

- App: http://localhost:5173
- API: http://localhost:4000

The first start downloads a local MongoDB (about a minute, one time only) and loads demo data: 3 users, 2 circles, 4 past sessions with reports and 2 upcoming sessions. Log in as any of these:

| Email | Password |
|---|---|
| aisha@demo.dev | demo1234 |
| ben@demo.dev | demo1234 |
| chen@demo.dev | demo1234 |

To try the full loop, open a second browser profile as another user, join the same room and agree to recording. Then, as the teacher or circle owner, end the session and watch the report come in.

```bash
npm run seed    # reset demo data (stop the dev server first)
npm run eval    # run the scoring eval
npm run build -w client
```

## Mock mode

Each outside service turns on only when its keys are in `server/.env`. Until then, AlgoCircles uses a realistic stand-in, so you can click through everything offline. `GET /api/health` shows which services are mocked.

| Service | Without keys (mock) | With keys (real) |
|---|---|---|
| Database | Local MongoDB saved in `server/.data`, demo data loaded on first start | `MONGODB_URI` |
| Voice room | Room UI with simulated participants and speaking rings, plus an **Upload audio** button | `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` |
| Transcription | Sample teach-back transcript | `OPENAI_API_KEY` |
| Report | Sample report | `ANTHROPIC_API_KEY` (+ optional `ANTHROPIC_MODEL`) |

When the Anthropic key is set, report requests turn on Anthropic's server-side fallback: if the model declines a request, another model can handle it. Set `ANTHROPIC_FALLBACKS=off` to disable this.

## Checking the AI against a human

Before trusting a score, compare it with your own. Drop transcripts into `eval/samples/*.txt` (an optional first line `# Problem: Title | url` gives the reviewer context) and add your scores to `eval/manual_scores.csv`:

```csv
file,my_score
islands_aisha.txt,72
```

`npm run eval` writes `eval/results.csv` (`file, my_score, ai_score, diff`) and prints the **average absolute difference** and the **% within 10 points** of your score.

## Details that matter

- **Consent first.** The End button stays disabled and nothing is recorded until everyone present has agreed. If someone new joins, they have to agree too.
- **Validation everywhere.** Every route checks its input with zod, and errors come back in one consistent format.
- **Rate limits.** Report generation is limited to 5 per user per 10 minutes, and login and signup are limited too.
- **No secrets in code.** Everything comes from `.env`, and `.env.example` documents it.
- **Survives restarts.** Reports left in progress when the server stopped are resumed when it starts again.
- **Accessible.** You can use the whole app with a keyboard, focus is always visible, modals close with Esc, and reduced-motion settings are respected.

## Design choices

- The teacher's audio is recorded **in their own browser** (MediaRecorder on their LiveKit mic track) and uploaded when they end the session. This avoids running a LiveKit Egress service for an MVP.
- The report pipeline runs **inside the API process**. Status is saved at every step, so the UI can poll it, and a proper queue can be added later.
- Auth (`server/src/services/identity.ts`) and progress stats (`server/src/services/progress.ts`) each sit behind a small interface. That way, changing how login or attendance works doesn't touch the routes.

## Roadmap

These are deliberately left out of the MVP:

- **Shared code editor**: write the solution together while teaching
- **Doubt wall**: park questions nobody could answer, and come back to them later
- **Guest mentor**: invite someone experienced to sit in on a session
- **Misconception map**: recurring gaps across a circle over time
- **Leaderboard**: friendly streaks within and across circles
