import { Router } from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { User } from '../models/User.js';
import { identity } from '../services/identity.js';
import { asyncH, HttpError, requireAuth, validate } from '../middleware/index.js';

const r = Router();
const COLORS = ['#8B5CF6', '#22D3EE', '#F472B6', '#34D399', '#FBBF24', '#60A5FA'];
const limiter = rateLimit({ windowMs: 15 * 60_000, limit: 30, standardHeaders: true, legacyHeaders: false });

export const publicUser = (u: { _id: unknown; name: string; email: string; avatarColor?: string | null }) => ({
  id: String(u._id), name: u.name, email: u.email, avatarColor: u.avatarColor,
});

const email = z.string().trim().toLowerCase().email().max(120);

r.post('/signup', limiter, validate({ body: z.object({ name: z.string().trim().min(2).max(60), email, password: z.string().min(8).max(100) }) }),
  asyncH(async (req, res) => {
    const { name, email, password } = req.body;
    if (await User.exists({ email })) throw new HttpError(409, 'An account with this email already exists');
    const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 10), avatarColor: COLORS[Math.floor(Math.random() * COLORS.length)] });
    res.status(201).json({ token: identity.issueToken(String(user._id)), user: publicUser(user) });
  }));

r.post('/login', limiter, validate({ body: z.object({ email, password: z.string().min(1).max(100) }) }),
  asyncH(async (req, res) => {
    const user = await User.findOne({ email: req.body.email }).select('+passwordHash');
    if (!user || !(await bcrypt.compare(req.body.password, user.passwordHash))) throw new HttpError(401, 'Invalid email or password');
    res.json({ token: identity.issueToken(String(user._id)), user: publicUser(user) });
  }));

r.get('/me', requireAuth, asyncH(async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) throw new HttpError(401, 'Not authenticated');
  res.json({ user: publicUser(user) });
}));

export default r;
