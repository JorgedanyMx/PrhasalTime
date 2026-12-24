import { expect, test } from 'vitest';
import { verbs } from '../../data/seed/verbs';
import { search } from './search';

test.each([
  ['gave up', 'give up'], ['giving up', 'give up'], ['gives up', 'give up'], ['broke down', 'break down'],
  ['ran out of', 'run out of'], ['put it off', 'put off'], ['turn the TV off', 'turn off'], ['picked her up', 'pick up'],
  ['putting up with', 'put up with'], ['carried out', 'carry out'], ['posponer', 'put off'], ['tolerate', 'put up with'], ['postpne', 'put off'],
])('%s → %s', (input, lemma) => expect(search(input)[0]?.lemma).toBe(lemma));

test('no separa un verbo inseparable', () => expect(search('look the dog after')).toEqual([]));
test('semilla completa y sin duplicados', () => expect(new Set(verbs.map((v) => v.lemma)).size).toBe(36));

test('todos los verbos tienen alerta', async () => {
  const { traps } = await import('../../data/seed/verbs');
  expect(verbs.filter((v) => !traps[v.lemma])).toEqual([]);
});
