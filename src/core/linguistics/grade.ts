import type { ExamQuestion } from '../../types/schemas';
import { normalize } from './search';

/** Regla Cambridge: una contracción cuenta como las palabras sin contraer. */
export const countWords = (s: string) => s.trim().split(/\s+/).filter(Boolean)
  .reduce((n, w) => n + (/(n['’]t|['’](re|ve|ll|d|m))$|^(it|he|she|that|there|what)['’]s$/i.test(w) ? 2 : 1), 0);

export function grade(q: ExamQuestion, answer: string): { ok: boolean; feedback?: string } {
  const a = normalize(answer);
  const trap = q.disallowedPatterns?.find((p) => ` ${a} `.includes(` ${normalize(p.pattern)} `));
  if (trap) return { ok: false, feedback: trap.feedbackEs };
  if (q.questionType === 'key-word-transformation' && q.keyword) {
    if (!a.split(' ').includes(normalize(q.keyword))) return { ok: false, feedback: `Usa “${q.keyword}” sin cambiarla.` };
    const { min, max } = q.wordRange ?? { min: 2, max: 5 };
    const n = countWords(answer);
    if (n < min || n > max) return { ok: false, feedback: `Escribe entre ${min} y ${max} palabras (hay ${n}).` };
  }
  return { ok: q.acceptedAnswers.some((x) => normalize(x) === a) };
}

export type Mark = { char: string; type: 'ok' | 'missing' | 'extra' | 'wrong' };
export function diff(expected: string, actual: string): Mark[] {
  const e = expected.toLowerCase(), a = actual.toLowerCase();
  const d = Array.from({ length: e.length + 1 }, (_, i) => Array.from({ length: a.length + 1 }, (_, j) => (i && j ? 0 : i + j)));
  const at = (i: number, j: number) => d[i]![j]!;
  for (let i = 1; i <= e.length; i++) for (let j = 1; j <= a.length; j++)
    d[i]![j] = Math.min(at(i - 1, j) + 1, at(i, j - 1) + 1, at(i - 1, j - 1) + (e[i - 1] === a[j - 1] ? 0 : 1));
  const out: Mark[] = [];
  for (let i = e.length, j = a.length; i || j; ) {
    const same = e[i - 1] === a[j - 1];
    if (i && j && at(i, j) === at(i - 1, j - 1) + (same ? 0 : 1)) { out.push({ char: expected[i - 1]!, type: same ? 'ok' : 'wrong' }); i--; j--; }
    else if (i && at(i, j) === at(i - 1, j) + 1) { out.push({ char: expected[i - 1]!, type: 'missing' }); i--; }
    else { out.push({ char: actual[j - 1]!, type: 'extra' }); j--; }
  }
  return out.reverse();
}
