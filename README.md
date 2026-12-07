# AlgoCircles

**Teach it back. Actually learn it.**

You've probably solved a problem on LeetCode, felt good about it, and then gone blank when someone asked *why* it works. AlgoCircles is built around that moment. If you can explain a solution out loud to other people, you understand it. If you can't, you've found what you still need to learn.

AlgoCircles is a study space for people learning data structures and algorithms. You join a small, invite-only group called a **Circle** (4–6 people). Each session, one member **teaches back** a problem over a live voice call. When the call ends, the teacher gets a report on their explanation: how clear it was, what they skipped, and two problems to try next.

> Standalone prototype; designed to embed via SSO and platform progress data.

---

## How it works

1. **Form a Circle.** Create one around a goal ("Graphs in 4 weeks") and a weekly target, then share the invite link. As the creator, you approve who joins. Circles stay small on purpose.
2. **Teach it back.** In a live voice room, one person explains the pinned problem while the others listen, ask questions and push back. Nothing is recorded until everyone taps *"I agree to recording"*.
3. **Get your report.** The teacher's audio is transcribed and reviewed. The report gives:
   - an overall score, plus sub-scores for **approach, edge cases, complexity, clarity**
   - what you explained well
   - **gaps**: what you missed, and how to fix it
   - **two follow-up problems** aimed at those gaps
   - a confidence note, because this is a *suggestion, not a final judgment*

The AI is told to judge only what is actually in the transcript. If you didn't say it, the AI doesn't assume you know it, and it never makes things up.

## Screenshots

_Coming soon: landing page, dashboard, live room, report page._

## Architecture

```mermaid
flowchart LR
  A[Teacher's audio track] --> B[Whisper<br/>speech to text]
  B --> C[Transcript<br/>with timestamps]
  C --> D[Claude<br/>strict JSON output]
  D --> E{zod validation}
  E -->|valid| F[(Report<br/>MongoDB)]
  E -->|invalid| G[status: failed<br/>retry]
  F --> H[Report page<br/>polls pending → processing → ready]
```

| Layer | Stack |
|---|---|
| Frontend | React, Vite, TypeScript, Tailwind, Framer Motion, lucide-react |
| Backend | Node, Express, MongoDB (Mongoose), JWT auth |
| Voice | LiveKit, one audio track per participant |
| Transcription | OpenAI Whisper |
| Report | Anthropic API (model set by env var), JSON validated with zod |

```
algocircles/
├── client/   React app
├── server/   Express API, models, report pipeline, seed script
└── eval/     compares AI scores against your own manual scores
```

Auth and progress data each sit behind their own small interface (`server/src/services/identity.ts`), so a host platform could later replace them with its own SSO and learner data without touching the routes.

## Setup in 5 minutes

You need **Node 20+**. You don't need any API keys or a database to start.

```bash
git clone https://github.com/ssz2605/AlgoCircles.git
cd AlgoCircles
npm install
cp server/.env.example server/.env
npm run dev -w server        # API on http://localhost:4000
```

On first run, a local MongoDB is downloaded (this takes a minute once) and filled with demo data. Log in with:

| Email | Password |
|---|---|
| aisha@demo.dev | demo1234 |
| ben@demo.dev | demo1234 |
| chen@demo.dev | demo1234 |

Other commands:

```bash
npm run seed    # reset demo data (stop the server first)
npm run eval    # run the scoring eval
```

## Mock mode

Each external service turns on only when its keys are in `server/.env`. Until then, a realistic stand-in is used, so you can try every screen offline.

| Service | Without keys | With keys |
|---|---|---|
| Database | Local MongoDB, saved in `server/.data` | `MONGODB_URI` |
| Voice room | Room UI with sample participants and an "Upload recording" button | `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` |
| Transcription | Sample teach-back transcript | `OPENAI_API_KEY` |
| Report | Sample report (one of three versions) | `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL` |

`GET /api/health` shows which services are currently mocked.

## Checking the AI against a human

Before trusting an AI score, compare it with your own. Put transcripts in `eval/samples/*.txt` and your scores in `eval/manual_scores.csv`:

```csv
file,my_score
islands_aisha.txt,72
```

`npm run eval` writes `eval/results.csv` (`file, my_score, ai_score, diff`) and prints the **average absolute difference** and the **% of reports within 10 points** of your score.

## Built with care

- Every route validates its input, and errors come back in one consistent format.
- Report generation is rate-limited (it's the expensive call).
- No secrets in code. Everything comes from `.env`, and `.env.example` documents it.
- Recording waits until every participant agrees.
- Shared report links use unguessable IDs and show only finished reports.

## Status

| Phase | |
|---|---|
| Server, report pipeline, seed, eval | ✅ done |
| Report page UI | 🚧 next |
| Auth and Circles UI | ⏳ |
| Live room and polish | ⏳ |

Progress notes live in [`PROGRESS.md`](PROGRESS.md).

## Roadmap (after the MVP)

- **Shared code editor**: write the solution together while teaching
- **Doubt wall**: questions you couldn't answer in the session, for later
- **Guest mentor**: invite an experienced person to sit in on a session
- **Misconception map**: recurring gaps across a Circle, shown over time
- **Leaderboard**: friendly consistency streaks within and across Circles
