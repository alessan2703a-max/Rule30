function pad2(n: number) {
  return n.toString().padStart(2, '0');
}

export function toDateKeyLocal(date: Date): string {
  const y = date.getFullYear();
  const m = pad2(date.getMonth() + 1);
  const d = pad2(date.getDate());
  return `${y}-${m}-${d}`;
}

export function getTodayKeyLocal(): string {
  return toDateKeyLocal(new Date());
}

export function addDaysKey(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split('-').map((v) => Number(v));
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return toDateKeyLocal(dt);
}

export function diffDaysKey(startKey: string, endKey: string): number {
  const [sy, sm, sd] = startKey.split('-').map((v) => Number(v));
  const [ey, em, ed] = endKey.split('-').map((v) => Number(v));
  const a = new Date(sy, sm - 1, sd);
  const b = new Date(ey, em - 1, ed);
  const ms = b.getTime() - a.getTime();
  return Math.floor(ms / (24 * 60 * 60 * 1000));
}

