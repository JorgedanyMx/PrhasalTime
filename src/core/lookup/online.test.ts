import { expect, test } from 'vitest';
import { toEntry } from './online';

test('convierte la respuesta del diccionario', () => {
  const e = toEntry('put off', { entries: [{ partOfSpeech: 'verb', senses: [{ definition: 'To delay.', examples: ['Put it off.'] }] }] });
  expect(e.senses[0]).toEqual({ definition: 'To delay.', example: 'Put it off.' });
  expect(e.url).toBe('https://en.wiktionary.org/wiki/put_off');
});
test('rechaza una palabra sin verbo', () => expect(() => toEntry('x', { entries: [] })).toThrow());
