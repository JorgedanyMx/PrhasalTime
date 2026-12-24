import { expect, test } from 'vitest';
import { chunk } from './chunk';

test('respeta el máximo y no pierde texto', () => {
  const text = 'We had to put it off, because nobody was ready. '.repeat(8).trim();
  const parts = chunk(text);
  expect(parts.every((p) => p.length <= 120)).toBe(true);
  expect(parts.join(' ')).toBe(text);
});
