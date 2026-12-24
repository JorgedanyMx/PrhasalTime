import { expect, test } from 'vitest';
import { ExamQuestion } from './schemas';
const q = { id: 'q1', linkedVerbIds: [], examFramework: 'cambridge-b2', questionType: 'key-word-transformation', cefrLevel: 'B2',
  promptEs: 'Reescribe', acceptedAnswers: ['put it off'], explanationEs: 'x', source: 'user_custom',
  createdAt: '2026-12-24T00:00:00Z', updatedAt: '2026-12-24T00:00:00Z' };
test('KWT exige keyword', () => {
  expect(ExamQuestion.safeParse(q).success).toBe(false);
  expect(ExamQuestion.safeParse({ ...q, keyword: 'OFF' }).success).toBe(true);
});
