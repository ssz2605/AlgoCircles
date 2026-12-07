import { Types } from 'mongoose';
import { Router } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import rateLimit from 'express-rate-limit';
import { config, mock } from '../config.js';
import { Session } from '../models/Session.js';
import { Report } from '../models/Report.js';
import { runPipeline } from '../services/pipeline.js';
import { loadCircleFor } from '../services/access.js';
import { roomToken } from '../services/livekit.js';
import { User } from '../models/User.js';
import { asyncH, HttpError, idParams, requireAuth, validate } from '../middleware/index.js';

const r = Router();
fs.mkdirSync(config.uploadDir, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: config.uploadDir,
    filename: (_req, file, cb) => cb(null, `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${path.extname(file.originalname).slice(0, 6) || '.webm'}`),
  }),
  limits: { fileSize: 25 * 1024 * 1024 }, // Whisper API limit
  fileFilter: (_req, file, cb) => cb(null, /^(audio|video)\//.test(file.mimetype)),
});

/** Report generation is expensive: max 5 per user per 10 min. */
export const reportLimiter = rateLimit({
  windowMs: 10 * 60_000, limit: 5, standardHeaders: true, legacyHeaders: false,
  keyGenerator: (req) => req.userId ?? req.ip ?? 'anon',
  message: { error: 'Too many report requests, try again in a few minutes' },
});

r.get('/:id', requireAuth, validate({ params: idParams }), asyncH(async (req, res) => {
  const s = await Session.findById(req.params.id).populate('teacher', 'name avatarColor').populate('participants', 'name avatarColor').populate('circle', 'name').select('-transcript');
  if (!s) throw new HttpError(404, 'Session not found');
  const circleId = (s.circle as unknown as { _id: unknown })._id;
  const { circle, me } = await loadCircleFor(circleId, req.userId!);
  await circle.populate('members.user', 'name avatarColor');
  const members = circle.members.filter((m) => m.status === 'approved').map((m) => m.user);
  const present = s.participants.map((p) => String((p as unknown as { _id: unknown })._id));
  const allConsented = present.length > 0 && present.every((id) => s.consents.some((c) => String(c) === id));
  res.json({ session: s, members, allConsented, myRole: me.role, livekitMock: mock.livekit });
}));

/** Marks the user present (and the session live). Consent resets if a new person joins. */
r.post('/:id/join', requireAuth, validate({ params: idParams }), asyncH(async (req, res) => {
  const s = await Session.findById(req.params.id);
  if (!s) throw new HttpError(404, 'Session not found');
  await loadCircleFor(s.circle, req.userId!);
  if (s.status === 'ended') throw new HttpError(409, 'This session has ended');
  // Atomic updates: the client may call join twice concurrently.
  await Session.updateOne({ _id: s._id }, { $addToSet: { participants: new Types.ObjectId(req.userId) } });
  await Session.updateOne({ _id: s._id, status: 'scheduled' }, { status: 'live', startedAt: new Date() });
  const user = await User.findById(req.userId);
  res.json(await roomToken(`session-${s._id}`, req.userId!, user?.name ?? 'Member'));
}));

r.post('/:id/leave', requireAuth, validate({ params: idParams }), asyncH(async (req, res) => {
  await Session.updateOne({ _id: req.params.id, status: 'live' }, { $pull: { participants: req.userId, consents: req.userId } });
  res.json({ ok: true });
}));

r.post('/:id/consent', requireAuth, validate({ params: idParams }), asyncH(async (req, res) => {
  const s = await Session.findById(req.params.id);
  if (!s) throw new HttpError(404, 'Session not found');
  await loadCircleFor(s.circle, req.userId!);
  if (!s.participants.some((p) => String(p) === req.userId)) throw new HttpError(400, 'Join the room first');
  await Session.updateOne({ _id: s._id }, { $addToSet: { consents: req.userId } });
  res.json({ ok: true });
}));

/** Ends the session, stores the teacher's audio (optional in mock mode) and starts the report pipeline. */
r.post('/:id/end', requireAuth, reportLimiter, validate({ params: idParams }), upload.single('audio'), asyncH(async (req, res) => {
  const s = await Session.findById(req.params.id);
  if (!s) throw new HttpError(404, 'Session not found');
  const { me } = await loadCircleFor(s.circle, req.userId!);
  if (String(s.teacher) !== req.userId && me.role !== 'owner') throw new HttpError(403, 'Only the teacher or owner can end the session');
  if (s.status === 'ended') throw new HttpError(409, 'This session has already ended');
  if (s.report) throw new HttpError(409, 'This session already has a report');
  if (!req.file && !mock.whisper) throw new HttpError(400, 'Audio recording is required');
  const allConsented = s.participants.length > 0 && s.participants.every((p) => s.consents.some((c) => String(c) === String(p)));
  if (req.file && !allConsented) {
    fs.rmSync(req.file.path, { force: true });
    throw new HttpError(409, 'Everyone in the room must agree to recording first');
  }

  s.set({ status: 'ended', endedAt: new Date(), audioUrl: req.file ? `/uploads/${req.file.filename}` : undefined });
  const report = await Report.create({ session: s._id, circle: s.circle });
  s.report = report._id;
  await s.save();
  void runPipeline(String(report._id));
  res.status(202).json({ reportId: String(report._id) });
}));

export default r;
