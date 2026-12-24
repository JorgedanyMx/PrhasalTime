import { expect, test } from 'vitest';
import { rate } from './schedule';
import { streak } from './stats';

test('Fácil programa más lejos que Otra vez, también tras serializar', () => {
  const now = new Date('2026-12-24T12:00:00');
  const first = JSON.parse(JSON.stringify(rate('a', undefined, 3, now)));
  expect(rate('a', first, 4, now).card.due > rate('a', first, 1, now).card.due).toBe(true);
});
test('racha', () => {
  expect(streak(['2026-12-22', '2026-12-23'], '2026-12-24')).toBe(2);
  expect(streak(['2026-12-21'], '2026-12-24')).toBe(0);
});
