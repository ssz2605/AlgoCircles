import { Router } from 'express';
import { z } from 'zod';
import { Report } from '../models/Report.js';
import { Session } from '../models/Session.js';
import { runPipeline } from '../services/pipeline.js';
import { loadCircleFor } from '../services/access.js';
import { reportLimiter } from './sessions.js';
import { asyncH, HttpError, idParams, requireAuth, validate } from '../middleware/index.js';

const r = Router();

async function withSession(report: InstanceType<typeof Report>) {
  const session = await Session.findById(report.session).populate('teacher', 'name avatarColor').select('-audioUrl');
  return { report, session };
}

r.get('/share/:shareId', validate({ params: z.object({ shareId: z.string().min(6).max(32) }) }), asyncH(async (req, res) => {
  const report = await Report.findOne({ shareId: req.params.shareId, status: 'ready' });
  if (!report) throw new HttpError(404, 'Report not found');
  res.json(await withSession(report));
}));

r.get('/:id', requireAuth, validate({ params: idParams }), asyncH(async (req, res) => {
  const report = await Report.findById(req.params.id);
  if (!report) throw new HttpError(404, 'Report not found');
  await loadCircleFor(report.circle, req.userId!);
  res.json(await withSession(report));
}));

r.post('/:id/retry', requireAuth, reportLimiter, validate({ params: idParams }), asyncH(async (req, res) => {
  const report = await Report.findById(req.params.id);
  if (!report) throw new HttpError(404, 'Report not found');
  await loadCircleFor(report.circle, req.userId!);
  if (report.status !== 'failed') throw new HttpError(409, 'Only failed reports can be retried');
  report.set({ status: 'pending', stage: 'queued', error: undefined });
  await report.save();
  void runPipeline(String(report._id));
  res.status(202).json({ ok: true });
}));

export default r;
