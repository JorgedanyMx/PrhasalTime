import 'fake-indexeddb/auto';
import { expect, test } from 'vitest';
import { ExamQuestion } from '../../types/schemas';
import { questions } from '../../data/seed/questions';

test('45 reactivos válidos', () => {
  expect(questions).toHaveLength(45);
  questions.forEach((q) => ExamQuestion.parse(q));
});
test('guarda el progreso', async () => {
  const { storage } = await import('./progress');
  await storage.record('seed-1', true);
  await storage.record('seed-1', false);
  expect(await storage.all()).toEqual([{ questionId: 'seed-1', correct: 1, wrong: 1 }]);
});
