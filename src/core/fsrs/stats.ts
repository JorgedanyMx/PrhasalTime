export interface LogEntry { id: string; day: string; exam: string; ok: boolean; xp?: number }
export const dayOf = (d = new Date()) => d.toLocaleDateString('en-CA'); // AAAA-MM-DD local

export function streak(days: string[], today = dayOf()): number {
  const set = new Set(days), d = new Date(`${today}T12:00:00`);
  if (!set.has(today)) d.setDate(d.getDate() - 1); // hoy aún se puede completar
  let n = 0;
  for (; set.has(dayOf(d)); d.setDate(d.getDate() - 1)) n++;
  return n;
}
