import { Circle } from '../models/Circle.js';
import { HttpError } from '../middleware/index.js';

/** Loads a circle and asserts the user is an approved member (or owner when ownerOnly). */
export async function loadCircleFor(circleId: unknown, userId: string, opts: { ownerOnly?: boolean } = {}) {
  const circle = await Circle.findById(circleId);
  if (!circle) throw new HttpError(404, 'Circle not found');
  const me = circle.members.find((m) => String(m.user) === userId && m.status === 'approved');
  if (!me) throw new HttpError(403, 'You are not a member of this circle');
  if (opts.ownerOnly && me.role !== 'owner') throw new HttpError(403, 'Only the circle owner can do this');
  return { circle, me };
}
