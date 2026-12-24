import { expect, test } from 'vitest';
import { rate } from '../fsrs/schedule';
import { parseBackup } from './backup';

test('acepta un repaso real y rechaza filas inválidas', () => {
  const r = parseBackup(JSON.stringify({ reviews: [rate('a', undefined, 3), { itemId: 'b' }], progress: [{ questionId: 'a', correct: -1, wrong: 0 }] }));
  expect([r.reviews.length, r.progress.length, r.errors.length]).toEqual([1, 0, 2]);
  expect(r.reviews[0]?.card.due).toBeInstanceOf(Date);
});
test('rechaza enlaces que no sean web', () =>
  expect(parseBackup(JSON.stringify({ saved: [{ lemma: 'x', url: 'javascript:alert(1)', senses: [], sentences: [] }] })).saved).toEqual([]));
