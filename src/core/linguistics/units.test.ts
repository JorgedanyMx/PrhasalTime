import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { verbs } from '../../data/seed/verbs';
import { toQuestions } from '../io/packs';
import '../io/content';
import { linked, units } from './units';

test('las unidades cubren todos los verbos y todas tienen ejercicios', () => {
  expect(new Set(units.flatMap(([, v]) => v)).size).toBe(verbs.length);
  units.forEach(([, v]) => expect(linked(v).length).toBeGreaterThan(0));
});
test('paquetes publicados válidos', () => ['trabajo', 'diario'].forEach((p) => expect(toQuestions(p, readFileSync(`packs/${p}.csv`, 'utf8'))).toHaveLength(10)));
