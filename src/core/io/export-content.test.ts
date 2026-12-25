import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { verbs, traps } from '../../data/seed/verbs';
import { examples } from '../../data/seed/examples';
import { extra } from '../../data/seed/extra';
import { questions } from '../../data/seed/questions';
import { Content, toQuestions } from './content';

test('content.json es válido (se genera si no existe)', () => {
  if (!existsSync('packs/content.json')) writeFileSync('packs/content.json', JSON.stringify({ version: '1',
    verbs: verbs.map((v) => ({ ...v, exampleEs: examples[v.lemma]?.first, examples: examples[v.lemma]?.more, ipa: extra[v.lemma]?.ipa, trap: traps[v.lemma] })),
    questions: questions.map((q) => ({ id: q.id, type: q.questionType, exam: q.examFramework, level: q.cefrLevel, prompt: q.promptEs,
      answers: q.acceptedAnswers, options: q.options, keyword: q.keyword, explanation: q.explanationEs })) }, null, 1));
  const c = Content.parse(JSON.parse(readFileSync('packs/content.json', 'utf8')));
  expect(toQuestions(c)).toHaveLength(c.questions.length);
});
