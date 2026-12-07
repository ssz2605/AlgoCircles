import { Types } from 'mongoose';
import { Session } from '../models/Session.js';

/** Progress boundary: swap for another data source without touching routes. */
export interface ProgressProvider {
  /** Sessions held this calendar month and how many each member attended. */
  monthlyAttendance(circleId: string): Promise<{ total: number; byUser: Record<string, number> }>;
  /** Ended sessions since Monday 00:00, per circle. */
  weeklyDone(circleIds: string[]): Promise<Record<string, number>>;
}

export function startOfWeek(d = new Date()) {
  const s = new Date(d);
  s.setHours(0, 0, 0, 0);
  s.setDate(s.getDate() - ((s.getDay() + 6) % 7));
  return s;
}

const localProgress: ProgressProvider = {
  async monthlyAttendance(circleId) {
    const now = new Date();
    const from = new Date(now.getFullYear(), now.getMonth(), 1);
    const sessions = await Session.find({ circle: circleId, status: 'ended', endedAt: { $gte: from } }).select('participants');
    const byUser: Record<string, number> = {};
    for (const s of sessions) for (const p of s.participants) byUser[String(p)] = (byUser[String(p)] ?? 0) + 1;
    return { total: sessions.length, byUser };
  },
  async weeklyDone(circleIds) {
    const rows = await Session.aggregate<{ _id: Types.ObjectId; n: number }>([
      { $match: { circle: { $in: circleIds.map((id) => new Types.ObjectId(id)) }, status: 'ended', endedAt: { $gte: startOfWeek() } } },
      { $group: { _id: '$circle', n: { $sum: 1 } } },
    ]);
    return Object.fromEntries(rows.map((r) => [String(r._id), r.n]));
  },
};

export const progress: ProgressProvider = localProgress;
