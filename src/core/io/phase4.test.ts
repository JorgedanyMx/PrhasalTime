import { expect, test } from 'vitest';
import { questions } from '../../data/seed/questions';
import { countWords, diff, grade } from '../linguistics/grade';
import { fromCsv, toCsv } from './io';

test('cada respuesta semilla aprueba su calificador', () =>
  questions.forEach((q) => q.acceptedAnswers.forEach((a) => expect(grade(q, a).ok, `${q.id}: ${a}`).toBe(true))));
test('contracciones', () => expect([countWords("can't put it off"), countWords("Tom's car")]).toEqual([5, 2]));
test('diff marca la letra omitida', () => expect(diff('off', 'of').filter((m) => m.type === 'missing')).toHaveLength(1));
test('CSV ida y vuelta con comas, comillas y BOM', () => {
  const q = { ...questions[0]!, promptEs: 'Di "hola", ya\nmismo' };
  expect(fromCsv('\uFEFF' + toCsv([q])).valid[0]?.promptEs).toBe(q.promptEs);
});
