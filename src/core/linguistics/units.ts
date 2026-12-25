import { questions } from '../../data/seed/questions';
import content from '../../../packs/content.json';
import { search } from './search';

export const units: [string, string[]][] = [
  ['Fundamentos', ['give up', 'turn off', 'pick up', 'look after', 'hold on', 'show up']],
  ['Rutina', ['work out', 'take off', 'drop off', 'run out of', 'get along with', 'break down']],
  ['Trabajo y TOEIC', ['set up', 'fill out', 'call off', 'put off', 'take over', 'carry out']],
  ['Académico', ['point out', 'look into', 'find out', 'figure out', 'go through', 'bring up']],
  ['Avanzado', ['put up with', 'live up to', 'get away with', 'look forward to', 'come up with', 'cut down on']],
  ['Retos', ['turn down', 'turn up', 'break up', 'take up', 'come across', 'rely on']],
  ['Decisiones', ['make up', 'throw away', 'keep up with', 'stick to', 'stand for', 'stand out', 'sit down']],
  ['Comunicación', ['write down', 'hang out', 'hang up', 'leave out', 'think over', 'speak up', 'hear from']],
  ['Imprevistos', ['fall apart', 'catch up', 'blow up', 'get up', 'get over', 'get by', 'pay back']],
  ['El día a día', ['sell out', 'wake up', 'grow up', 'shut down', 'let down', 'wear out', 'check in']],
  ['Dinero y compras', ['check out', 'back up', 'sort out', 'calm down', 'deal with', 'end up', 'hand in']],
  ['Trámites y trabajo', ['hand out', 'try on', 'look up', 'come back', 'call back', 'cheer up', 'clean up']],
  ['Para seguir', ['drop out']],
];

const links = new Map<string, string[]>();
for (const q of questions)
  for (const v of search(q.promptEs.replace(/_+/, q.acceptedAnswers[0] ?? '') + ' ' + q.acceptedAnswers.join(' ')))
    links.set(v.lemma, [...(links.get(v.lemma) ?? []), q.id]);

for (const q of content.questions)
  if ('verb' in q && q.verb) links.set(q.verb, [...(links.get(q.verb) ?? []), q.id]);

export const linked = (lemmas: string[]) => [...new Set(lemmas.flatMap((l) => links.get(l) ?? []))];
