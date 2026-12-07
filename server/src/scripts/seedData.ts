import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { Circle } from '../models/Circle.js';
import { Session } from '../models/Session.js';
import { Report } from '../models/Report.js';
import { MOCK_COIN_CHANGE, MOCK_VARIANTS, validateReport } from '../services/reportGen.js';
import { COIN_CHANGE_SEGMENTS, COIN_CHANGE_TRANSCRIPT, SAMPLE_SEGMENTS, SAMPLE_TRANSCRIPT } from '../services/sampleTranscript.js';

export const DEMO_PASSWORD = 'demo1234';
const day = 86_400_000;

/** Wipes and recreates demo data: 3 users, 2 circles, 4 past sessions with reports, 2 upcoming. */
export async function seedDemo() {
  await Promise.all([User.deleteMany({}), Circle.deleteMany({}), Session.deleteMany({}), Report.deleteMany({})]);
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const [aisha, ben, chen] = await User.create([
    { name: 'Aisha Khan', email: 'aisha@demo.dev', passwordHash, avatarColor: '#8B5CF6' },
    { name: 'Ben Ortiz', email: 'ben@demo.dev', passwordHash, avatarColor: '#22D3EE' },
    { name: 'Chen Wei', email: 'chen@demo.dev', passwordHash, avatarColor: '#F472B6' },
  ]);
  const now = Date.now();
  const member = (user: typeof aisha, role: 'owner' | 'member' = 'member', status = 'approved') => ({
    user: user._id, role, status, joinedAt: status === 'approved' ? new Date(now - 20 * day) : undefined,
  });

  const graphs = await Circle.create({
    name: 'Graph Grinders', goal: 'Graphs in 4 weeks', weeklyTarget: 3, createdBy: aisha._id,
    members: [member(aisha, 'owner'), member(ben), member(chen)],
  });
  const dp = await Circle.create({
    name: 'DP Dojo', goal: 'Dynamic programming patterns by January', weeklyTarget: 2, createdBy: ben._id,
    members: [member(ben, 'owner'), member(aisha), member(chen, 'member', 'pending')],
  });

  const past = [
    { circle: graphs, teacher: aisha, title: 'Number of Islands', url: 'https://leetcode.com/problems/number-of-islands/', ago: 0.1, people: [aisha, ben, chen] },
    { circle: graphs, teacher: ben, title: 'Number of Islands', url: 'https://leetcode.com/problems/number-of-islands/', ago: 5, people: [aisha, ben] },
    { circle: graphs, teacher: chen, title: 'Number of Islands', url: 'https://leetcode.com/problems/number-of-islands/', ago: 9, people: [aisha, ben, chen] },
    { circle: dp, teacher: ben, title: 'Coin Change', url: 'https://leetcode.com/problems/coin-change/', ago: 3, people: [aisha, ben] },
  ];
  for (const [i, p] of past.entries()) {
    const at = new Date(now - p.ago * day);
    const s = await Session.create({
      circle: p.circle._id, teacher: p.teacher._id, problemTitle: p.title, problemUrl: p.url,
      scheduledAt: at, startedAt: at, endedAt: new Date(at.getTime() + 35 * 60_000), status: 'ended',
      participants: p.people.map((u) => u._id), consents: p.people.map((u) => u._id),
      transcript: p.circle === dp ? { text: COIN_CHANGE_TRANSCRIPT, segments: COIN_CHANGE_SEGMENTS } : { text: SAMPLE_TRANSCRIPT, segments: SAMPLE_SEGMENTS },
    });
    const report = await Report.create({
      session: s._id, circle: p.circle._id, status: 'ready', stage: 'done', model: 'mock-report-v1',
      ...validateReport(structuredClone(p.circle === dp ? MOCK_COIN_CHANGE : MOCK_VARIANTS[i % MOCK_VARIANTS.length])),
    });
    s.report = report._id;
    await s.save();
  }

  await Session.create([
    { circle: graphs._id, teacher: chen._id, problemTitle: 'Network Delay Time', problemUrl: 'https://leetcode.com/problems/network-delay-time/', scheduledAt: new Date(now + 26 * 3_600_000) },
    { circle: dp._id, teacher: aisha._id, problemTitle: 'Longest Increasing Subsequence', problemUrl: 'https://leetcode.com/problems/longest-increasing-subsequence/', scheduledAt: new Date(now + 3 * day) },
  ]);
  return { users: [aisha, ben, chen].map((u) => u.email) };
}
