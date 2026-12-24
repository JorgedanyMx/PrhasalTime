import { expect, test } from 'vitest';
import { configure, rate } from './schedule';

test('el intervalo máximo se respeta', () => {
  configure(0.9, 1);
  const now = new Date('2026-12-24T12:00:00');
  expect(rate('a', undefined, 4, now).card.scheduled_days).toBeLessThanOrEqual(1);
  configure(0.9, 36500);
});
