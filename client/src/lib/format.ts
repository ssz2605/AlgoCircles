export const initials = (name = '?') => name.split(/\s+/).map((p) => p[0]).slice(0, 2).join('').toUpperCase();
export const mmss = (sec: number) => `${Math.floor(sec / 60).toString().padStart(2, '0')}:${Math.floor(sec % 60).toString().padStart(2, '0')}`;
export const fmtDate = (d: string | Date) => new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
export const fmtDateTime = (d: string | Date) =>
  new Date(d).toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
export function relative(d: string | Date) {
  const diff = new Date(d).getTime() - Date.now();
  const abs = Math.abs(diff), m = 60_000, h = 60 * m, day = 24 * h;
  const v = abs < h ? `${Math.max(1, Math.round(abs / m))}m` : abs < day ? `${Math.round(abs / h)}h` : `${Math.round(abs / day)}d`;
  return diff > 0 ? `in ${v}` : `${v} ago`;
}
export const scoreTone = (n: number) => (n >= 75 ? 'var(--color-lime)' : n >= 55 ? 'var(--color-amber)' : 'var(--color-coral)');
export const id = (x: { _id: string } | string) => (typeof x === 'string' ? x : x._id);
