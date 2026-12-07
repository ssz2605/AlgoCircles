import { Router } from 'express';
import { z } from 'zod';
import { Circle, MAX_MEMBERS } from '../models/Circle.js';
import { Session } from '../models/Session.js';
import { Report } from '../models/Report.js';
import { User } from '../models/User.js';
import { loadCircleFor } from '../services/access.js';
import { progress } from '../services/progress.js';
import { asyncH, HttpError, idParams, objectId, requireAuth, validate } from '../middleware/index.js';

const r = Router();
r.use(requireAuth);

const ONLINE_MS = 5 * 60_000;
type U = { _id: unknown; name: string; avatarColor?: string | null; lastSeenAt?: Date | null };
const userOut = (u: U) => ({
  id: String(u._id), name: u.name, avatarColor: u.avatarColor,
  online: !!u.lastSeenAt && Date.now() - new Date(u.lastSeenAt).getTime() < ONLINE_MS,
});
const USER_FIELDS = 'name avatarColor lastSeenAt';

/** Dashboard: my circles with weekly progress, next session, recent reports. */
r.get('/', asyncH(async (req, res) => {
  const circles = await Circle.find({ 'members.user': req.userId }).populate('members.user', USER_FIELDS).sort({ updatedAt: -1 });
  const approvedIds = circles
    .filter((c) => c.members.some((m) => String((m.user as unknown as U)._id) === req.userId && m.status === 'approved'))
    .map((c) => String(c._id));
  const [weekly, upcoming, reports] = await Promise.all([
    progress.weeklyDone(approvedIds),
    Session.find({ circle: { $in: approvedIds }, status: { $ne: 'ended' } }).sort({ scheduledAt: 1 }).populate('teacher', USER_FIELDS).populate('circle', 'name'),
    Report.find({ circle: { $in: approvedIds }, status: 'ready' }).sort({ createdAt: -1 }).limit(5)
      .populate({ path: 'session', select: 'problemTitle teacher endedAt', populate: { path: 'teacher', select: USER_FIELDS } }),
  ]);
  res.json({
    circles: circles.map((c) => {
      const mine = c.members.find((m) => String((m.user as unknown as U)._id) === req.userId)!;
      const next = upcoming.find((s) => String((s.circle as unknown as { _id: unknown })._id) === String(c._id));
      return {
        id: String(c._id), name: c.name, goal: c.goal, weeklyTarget: c.weeklyTarget,
        myStatus: mine.status, myRole: mine.role,
        members: c.members.filter((m) => m.status === 'approved').map((m) => userOut(m.user as unknown as U)),
        weekDone: weekly[String(c._id)] ?? 0,
        nextSession: next ? { id: String(next._id), problemTitle: next.problemTitle, scheduledAt: next.scheduledAt } : null,
      };
    }),
    nextSession: upcoming[0] ?? null,
    recentReports: reports,
  });
}));

r.post('/', validate({ body: z.object({
  name: z.string().trim().min(2).max(60),
  goal: z.string().trim().min(3).max(120),
  weeklyTarget: z.coerce.number().int().min(1).max(14),
}) }), asyncH(async (req, res) => {
  const c = await Circle.create({ ...req.body, createdBy: req.userId, members: [{ user: req.userId, role: 'owner', status: 'approved', joinedAt: new Date() }] });
  res.status(201).json({ id: String(c._id) });
}));

/** Invite preview (any logged-in user with the code). */
r.get('/invite/:code', validate({ params: z.object({ code: z.string().min(4).max(32) }) }), asyncH(async (req, res) => {
  const c = await Circle.findOne({ inviteCode: req.params.code }).populate('members.user', USER_FIELDS);
  if (!c) throw new HttpError(404, 'This invite link is not valid');
  const mine = c.members.find((m) => String((m.user as unknown as U)._id) === req.userId);
  const approved = c.members.filter((m) => m.status === 'approved');
  res.json({
    id: String(c._id), name: c.name, goal: c.goal, weeklyTarget: c.weeklyTarget,
    members: approved.map((m) => userOut(m.user as unknown as U)),
    full: approved.length >= MAX_MEMBERS, myStatus: mine?.status ?? null,
  });
}));

r.post('/invite/:code/join', validate({ params: z.object({ code: z.string().min(4).max(32) }) }), asyncH(async (req, res) => {
  const c = await Circle.findOne({ inviteCode: req.params.code });
  if (!c) throw new HttpError(404, 'This invite link is not valid');
  const existing = c.members.find((m) => String(m.user) === req.userId);
  if (existing?.status === 'approved') return res.json({ status: 'approved', id: String(c._id) });
  if (existing?.status === 'pending') return res.json({ status: 'pending', id: String(c._id) });
  if (c.members.filter((m) => m.status === 'approved').length >= MAX_MEMBERS) throw new HttpError(409, `This circle is full (${MAX_MEMBERS} members)`);
  if (existing) existing.set({ status: 'pending', requestedAt: new Date() });
  else c.members.push({ user: req.userId, role: 'member', status: 'pending' });
  await c.save();
  res.status(201).json({ status: 'pending', id: String(c._id) });
}));

r.get('/:id', validate({ params: idParams }), asyncH(async (req, res) => {
  const { circle, me } = await loadCircleFor(req.params.id, req.userId!);
  await circle.populate('members.user', USER_FIELDS);
  const [sessions, attendance] = await Promise.all([
    Session.find({ circle: circle._id }).sort({ scheduledAt: -1 }).limit(50)
      .populate('teacher', USER_FIELDS).populate('report', 'status overall_score'),
    progress.monthlyAttendance(String(circle._id)),
  ]);
  const weekly = await progress.weeklyDone([String(circle._id)]);
  const isOwner = me.role === 'owner';
  res.json({
    id: String(circle._id), name: circle.name, goal: circle.goal, weeklyTarget: circle.weeklyTarget,
    inviteCode: circle.inviteCode, myRole: me.role, maxMembers: MAX_MEMBERS,
    weekDone: weekly[String(circle._id)] ?? 0,
    members: circle.members
      .filter((m) => m.status === 'approved' || (isOwner && m.status === 'pending'))
      .map((m) => ({ ...userOut(m.user as unknown as U), role: m.role, status: m.status, attended: attendance.byUser[String((m.user as unknown as U)._id)] ?? 0 })),
    monthTotal: attendance.total,
    sessions,
  });
}));

r.post('/:id/members/:userId/:action', validate({
  params: z.object({ id: objectId, userId: objectId, action: z.enum(['approve', 'reject', 'remove']) }),
}), asyncH(async (req, res) => {
  const { circle } = await loadCircleFor(req.params.id, req.userId!, { ownerOnly: true });
  const m = circle.members.find((x) => String(x.user) === req.params.userId);
  if (!m) throw new HttpError(404, 'Member not found');
  if (m.role === 'owner') throw new HttpError(400, 'The owner cannot be changed');
  if (req.params.action === 'approve') {
    if (circle.members.filter((x) => x.status === 'approved').length >= MAX_MEMBERS) throw new HttpError(409, `Circle is full (${MAX_MEMBERS} max)`);
    m.set({ status: 'approved', joinedAt: new Date() });
  } else if (req.params.action === 'reject') m.set({ status: 'rejected' });
  else circle.members.pull({ user: m.user });
  await circle.save();
  res.json({ ok: true });
}));

r.post('/:id/sessions', validate({
  params: idParams,
  body: z.object({
    problemTitle: z.string().trim().min(2).max(120),
    problemUrl: z.string().trim().url().max(300).refine((u) => /^https:\/\/(www\.)?(leetcode\.com|codeforces\.com|atcoder\.jp|cses\.fi|geeksforgeeks\.org|hackerrank\.com)\//.test(u), 'Use a LeetCode, Codeforces, AtCoder, CSES, GFG or HackerRank link'),
    teacherId: objectId,
    scheduledAt: z.coerce.date(),
  }),
}), asyncH(async (req, res) => {
  const { circle } = await loadCircleFor(req.params.id, req.userId!);
  const { teacherId, ...rest } = req.body;
  if (!circle.members.some((m) => String(m.user) === teacherId && m.status === 'approved')) throw new HttpError(400, 'Teacher must be a circle member');
  if (!(await User.exists({ _id: teacherId }))) throw new HttpError(400, 'Unknown teacher');
  const s = await Session.create({ ...rest, circle: circle._id, teacher: teacherId });
  res.status(201).json({ id: String(s._id) });
}));

export default r;
