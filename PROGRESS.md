# AlgoCircles: progress

## Phases
1. [x] Server + mock pipeline + seed + eval
2. [ ] Report UI (client scaffold: Vite+React+TS+Tailwind+Framer+lucide; theme; Report page w/ score ring, sub-bars, strengths/gaps, follow-ups, transcript, share; polling)
3. [ ] Auth + circles (server: /api/circles CRUD, invite/join/approve/reject, max 6, sessions create/list, consistency view; ProgressProvider interface; client: landing, login/signup, dashboard, circle page)
4. [ ] Room + polish (LiveKit token route, room UI, consent gate, teacher-track MediaRecorder upload, mock room w/ "Upload recording"; skeletons, toasts, responsive, README)

## Next exact step
Phase 2: scaffold `client/` (Vite react-ts) with Tailwind, a `/api` proxy to :4000, then `ReportPage` that calls `GET /api/reports/:id` and `GET /api/reports/share/:shareId`.

## Layout
- `server/src`: config.ts (env + `mock` flags), db.ts, models/{User,Circle,Session,Report}, middleware/index.ts (requireAuth, validate(zod), HttpError, errorHandler), services/{identity,transcribe,reportGen,pipeline,access,sampleTranscript}, routes/{auth,sessions,reports}, scripts/{seed,seedData}
- `eval/`: run.ts, samples/*.txt, manual_scores.csv → results.csv
- Root npm workspaces: server, client, eval

## API so far
- POST /api/auth/signup, POST /api/auth/login, GET /api/auth/me
- GET /api/sessions/:id; POST /api/sessions/:id/end (multipart `audio`, rate limit 5/10min/user) → 202 {reportId}
- GET /api/reports/:id (member); GET /api/reports/share/:shareId (public, ready only); POST /api/reports/:id/retry
- GET /api/health → {mock}

## Decisions
- TypeScript server run with tsx (no build step). zod v4.
- No MONGODB_URI → embedded mongod (mongodb-memory-server, persisted in server/.data); auto-seeds when empty. First run downloads mongod (~one-time).
- Pipeline runs in-process (no queue). Report status pending→processing→ready/failed, `stage` = queued/transcribing/analyzing/done. Stuck reports resume on boot.
- LLM: `client.beta.messages.create` with JSON-schema structured output from zod (`z.toJSONSchema`), effort medium, refusal handling, server-side fallback `fallbacks:"default"` (ANTHROPIC_FALLBACKS=off disables). Scores are clamped to 0-100, then validated with zod.
- Auth is behind `IdentityProvider` (services/identity.ts) so SSO can replace it.
- Mock report picks one of 3 variants from the session id. Sharing uses an unguessable `shareId`.
- Membership checks are in services/access.ts `loadCircleFor`.

## Mock vs real
| Service | Mock when | Real when |
|---|---|---|
| DB | MONGODB_URI empty (embedded) | MONGODB_URI set |
| Whisper | OPENAI_API_KEY empty → sample transcript | key set (whisper-1 verbose_json, segments) |
| Report | ANTHROPIC_API_KEY empty → sample report | key set, model = ANTHROPIC_MODEL (default claude-opus-5-5) |
| LiveKit | not built yet (phase 4) | |

## Verified
- tsc clean; server boots + auto-seeds; login + validation errors OK; pipeline end-to-end on temp DB (processing→ready, 2 follow-ups); eval prints MAE/within-10.

## Known issues
- npm blocks install scripts (esbuild, mongodb-memory-server); both still work (mongod downloads on first use).
- Seed script and running server share server/.data: stop the server before `npm run seed` in embedded mode.

## Run
```
cd algocircles && npm install
npm run dev -w server      # API :4000 (root `npm run dev` once client exists)
npm run seed               # reset demo data (aisha|ben|chen@demo.dev / demo1234)
npm run eval
```
