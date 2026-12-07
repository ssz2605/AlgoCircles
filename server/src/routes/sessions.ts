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
  const s = await Session.findById(req.params.id).populate('teacher', 'name avatarColor').populate('participants', 'name avatarColor');
  if (!s) throw new HttpError(404, 'Session not found');
  await loadCircleFor(s.circle, req.userId!);
  res.json({ session: s });
}));

/** Ends the session, stores the teacher's audio (optional in mock mode) and starts the report pipeline. */
r.post('/:id/end', requireAuth, reportLimiter, validate({ params: idParams }), upload.single('audio'), asyncH(async (req, res) => {
  const s = await Session.findById(req.params.id);
  if (!s) throw new HttpError(404, 'Session not found');
  const { me } = await loadCircleFor(s.circle, req.userId!);
  if (String(s.teacher) !== req.userId && me.role !== 'owner') throw new HttpError(403, 'Only the teacher or owner can end the session');
  if (s.report) throw new HttpError(409, 'This session already has a report');
  if (!req.file && !mock.whisper) throw new HttpError(400, 'Audio recording is required');

  s.set({ status: 'ended', endedAt: new Date(), audioUrl: req.file ? `/uploads/${req.file.filename}` : undefined });
  const report = await Report.create({ session: s._id, circle: s.circle });
  s.report = report._id;
  await s.save();
  void runPipeline(String(report._id));
  res.status(202).json({ reportId: String(report._id) });
}));

export default r;
