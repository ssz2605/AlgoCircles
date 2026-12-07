# chalk: progress

Formerly "AlgoCircles". Renamed to **chalk**, with every reference to an external platform removed.

## Status: all 4 phases done
1. [x] Server + mock pipeline + seed + eval
2. [x] Report UI (score ring, sub-bars, strengths/gaps, follow-ups, transcript, share, polling)
3. [x] Auth + circles (create, invite, join request, approve/reject, max 6, schedule, consistency, dashboard)
4. [x] Room (LiveKit or mock, consent gate, teacher recording + upload, timer, mute) + polish

## Next (optional)
- Real-key smoke test (LiveKit, Whisper, Anthropic). Only the mock paths have been tested end to end.
- Add screenshots to the README. Rename the GitHub repo/folder to `chalk` (manual).

## Layout
- server/src: config, db, models/*, middleware/index, routes/{auth,circles,sessions,reports}, services/{identity,progress,access,livekit,transcribe,reportGen,pipeline,sampleTranscript}, scripts/{seed,seedData}
- client/src: main (routes), lib/{api,auth,types,format,useInterval}, components/{ui,toast,AppShell,Logo,SubScores,Countdown}, pages/{Landing,Auth,Dashboard,Circle,Join,Room,Report,NotFound}
- eval/run.ts

## Decisions
- Design: ink #0B0B0C, a single lime accent #C8F169, Instrument Serif headings, Inter UI, JetBrains Mono numbers. No gradients or glows.
- Teacher audio is recorded client-side (MediaRecorder on the LiveKit mic track); no Egress.
- Pipeline runs in-process and resumes stuck reports on boot.
- Embedded DB: fsync before stop plus SIGINT/SIGTERM handlers (otherwise writes are lost on Windows).
- Room join uses an atomic `$addToSet` (StrictMode calls join twice).
- LLM: beta.messages.create, JSON-schema output from zod, effort medium, refusal check, `fallbacks:"default"`.

## Mock vs real
DB (MONGODB_URI), LiveKit (3 vars), Whisper (OPENAI_API_KEY), Report (ANTHROPIC_API_KEY). Each one is mocked when its key is missing.

## Known issues
- Stop the dev server before `npm run seed` (both use server/.data).
- A session stays "live" if everyone leaves without ending it.

## Run
```
npm install && cp server/.env.example server/.env && npm run dev   # :5173 + :4000
npm run seed | npm run eval | npm run build -w client
```
