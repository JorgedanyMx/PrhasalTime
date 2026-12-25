import { expect, test } from 'vitest';
import { conjugate } from './conjugate';

test('regulares e irregulares', () => {
  expect(conjugate('turn')).toEqual(['turned', 'turned', 'turning']);
  expect(conjugate('take')).toEqual(['took', 'taken', 'taking']);
});
