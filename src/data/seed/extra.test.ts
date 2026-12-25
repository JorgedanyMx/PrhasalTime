import { expect, test } from 'vitest';
import { extra } from './extra';
import { verbs } from './verbs';

test('todos los verbos tienen IPA', () => verbs.forEach((v) => expect(extra[v.lemma]?.ipa).toBeTruthy()));
