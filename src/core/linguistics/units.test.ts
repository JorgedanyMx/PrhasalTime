import { expect, test } from 'vitest';
import { verbs } from '../../data/seed/verbs';
import '../io/content';
import { linked, units } from './units';

test('las unidades cubren todos los verbos y todas tienen ejercicios', () => {
  expect(new Set(units.flatMap(([, v]) => v)).size).toBe(verbs.length);
  units.forEach(([, v]) => expect(linked(v).length).toBeGreaterThan(0));
});
