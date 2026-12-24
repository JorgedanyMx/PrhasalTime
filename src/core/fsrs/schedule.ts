import { createEmptyCard, fsrs, generatorParameters, type Card, type Grade } from 'ts-fsrs';

let scheduler = fsrs();
export function configure(retention: number, maxDays: number) {
  scheduler = fsrs(generatorParameters({ request_retention: retention, maximum_interval: maxDays }));
}
export interface Review { itemId: string; card: Card; isLeech: boolean }
export const grades: [Grade, string][] = [[1, 'Otra vez'], [2, 'Difícil'], [3, 'Bien'], [4, 'Fácil']];

/** Al volver de un respaldo JSON las fechas llegan como texto. */
const revive = (c: Card): Card => ({ ...c, due: new Date(c.due), last_review: c.last_review ? new Date(c.last_review) : undefined });

export function rate(itemId: string, previous: Review | undefined, grade: Grade, now = new Date()): Review {
  const { card } = scheduler.next(previous ? revive(previous.card) : createEmptyCard(now), now, grade);
  return { itemId, card, isLeech: card.lapses >= 5 };
}

export function interval(previous: Review | undefined, grade: Grade, now = new Date()): string {
  const min = Math.round((rate('', previous, grade, now).card.due.getTime() - now.getTime()) / 60000);
  return min < 60 ? `${min} min` : min < 1440 ? `${Math.round(min / 60)} h` : `${Math.round(min / 1440)} d`;
}
