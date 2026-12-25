import { expect, test } from 'vitest';
import { questions } from '../../data/seed/questions';
import { examples } from '../../data/seed/examples';
import { verbs } from '../../data/seed/verbs';
import { bonus, levels, pick } from './lesson';

test('multiplicador diario', () => expect([bonus(10, 10), bonus(20, 10), bonus(31, 10)]).toEqual([1, 1.1, 1.2]));
test('cada nivel llena 10 preguntas', () =>
  levels.forEach((l) => expect(pick(questions.filter((q) => l.types.includes(q.questionType)), () => undefined)).toHaveLength(10)));
test('3 ejemplos por verbo', () => verbs.forEach((v) => expect(examples[v.lemma]?.more).toHaveLength(2)));
