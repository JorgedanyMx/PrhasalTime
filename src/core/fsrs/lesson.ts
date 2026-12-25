import type { ExamQuestion } from '../../types/schemas';

type Type = ExamQuestion['questionType'];
export const levels: { name: string; mult: number; types: Type[] }[] = [
  { name: 'Fácil', mult: 1, types: ['mcq-cloze', 'context-comprehension', 'word-order'] },
  { name: 'Medio', mult: 1.5, types: ['open-cloze', 'word-formation', 'mcq-cloze', 'word-order'] },
  { name: 'Difícil', mult: 2, types: ['key-word-transformation', 'dictation', 'open-cloze', 'word-formation'] },
];
/** +0.1 por cada 10 preguntas por encima de la meta del día. */
export const bonus = (today: number, goal: number) => 1 + Math.floor(Math.max(0, today - goal) / 10) / 10;

/** 10 preguntas al azar; primero los repasos vencidos, luego las nuevas. */
export function pick(list: ExamQuestion[], due: (id: string) => number | undefined, now = Date.now()): ExamQuestion[] {
  const rank = (q: ExamQuestion) => { const d = due(q.id); return d === undefined ? 1 : d <= now ? 0 : 2; };
  return list.map((q) => ({ q, r: rank(q) + Math.random() * 0.9 })).sort((a, b) => a.r - b.r).slice(0, 10).map((x) => x.q);
}
