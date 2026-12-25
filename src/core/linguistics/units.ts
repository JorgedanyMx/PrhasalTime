import { questions } from '../../data/seed/questions';
import { search } from './search';

export const units: [string, string[]][] = [
  ['Fundamentos', ['give up', 'turn off', 'pick up', 'look after', 'hold on', 'show up']],
  ['Rutina', ['work out', 'take off', 'drop off', 'run out of', 'get along with', 'break down']],
  ['Trabajo y TOEIC', ['set up', 'fill out', 'call off', 'put off', 'take over', 'carry out']],
  ['Académico', ['point out', 'look into', 'find out', 'figure out', 'go through', 'bring up']],
  ['Avanzado', ['put up with', 'live up to', 'get away with', 'look forward to', 'come up with', 'cut down on']],
  ['Retos', ['turn down', 'turn up', 'break up', 'take up', 'come across', 'rely on']],
];

const links = new Map<string, string[]>();
for (const q of questions)
  for (const v of search(q.promptEs.replace(/_+/, q.acceptedAnswers[0] ?? '') + ' ' + q.acceptedAnswers.join(' ')))
    links.set(v.lemma, [...(links.get(v.lemma) ?? []), q.id]);

export const linked = (lemmas: string[]) => [...new Set(lemmas.flatMap((l) => links.get(l) ?? []))];
