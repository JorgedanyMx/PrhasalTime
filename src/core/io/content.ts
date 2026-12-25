import { z } from 'zod';
import bundled from '../../../packs/content.json';
import { create } from 'zustand';
import { verbs, traps } from '../../data/seed/verbs';
import { examples } from '../../data/seed/examples';
import { extra } from '../../data/seed/extra';
import { ExamQuestion } from '../../types/schemas';
import { myVerbs, packs } from '../storage/progress';

const URL_ = 'https://raw.githubusercontent.com/JorgedanyMx/PrhasalTime/main/packs/content.json';
export const CONTENT_ID = 'contenido';
const s = z.string().min(1);
export const Content = z.object({
  version: s,
  verbs: z.array(z.object({ lemma: s, es: s, formal: s, example: s, exampleEs: s, separable: z.boolean(), ipa: z.string().default(''),
    trap: z.string().default(''), examples: z.array(z.tuple([s, s])).default([]) })),
  questions: z.array(z.object({ id: s, type: s, exam: s, level: s, prompt: s, answers: z.array(s).min(1),
    options: z.array(s).optional(), keyword: s.optional(), explanation: s, verb: s.optional() })),
});
export type ContentVerb = z.infer<typeof Content>['verbs'][number];

export function toQuestions(c: z.infer<typeof Content>): ExamQuestion[] {
  const now = new Date().toISOString();
  return c.questions.map((q) => ExamQuestion.parse({ id: q.id, questionType: q.type, examFramework: q.exam, cefrLevel: q.level, promptEs: q.prompt,
    acceptedAnswers: q.answers, options: q.options, keyword: q.keyword, explanationEs: q.explanation, linkedVerbIds: q.verb ? [q.verb] : [],
    source: 'official_pack', packId: CONTENT_ID, createdAt: now, updatedAt: now }));
}

function merge(list: ContentVerb[]) {
  for (const v of list) {
    const item = { lemma: v.lemma, es: v.es, formal: v.formal, example: v.example, separable: v.separable };
    const i = verbs.findIndex((x) => x.lemma === v.lemma);
    if (i < 0) verbs.push(item); else verbs[i] = item;
    if (v.trap) traps[v.lemma] = v.trap;
    examples[v.lemma] = { first: v.exampleEs, more: v.examples };
    const old = extra[v.lemma];
    extra[v.lemma] = { ipa: v.ipa || old?.ipa || '', meaning: old?.meaning, en: old?.en, es: old?.es };
  }
}

// El APK trae content.json incluido; "de fábrica" es eso.
const factory = Content.parse(bundled);
merge(factory.verbs);
export const baseQuestions = toQuestions(factory);
const base = { verbs: [...verbs], traps: { ...traps }, examples: { ...examples }, extra: { ...extra } };
export const useContent = create<{ revision: number }>()(() => ({ revision: 0 }));

let mine: ContentVerb[] = [];
let downloaded: ContentVerb[] = [];
/** Verbos creados por la persona: se suman a cualquier contenido. */
export function setMine(list: ContentVerb[]) { mine = list; applyVerbs(downloaded); }

/** Sin argumento vuelve a los verbos de fábrica. */
export function applyVerbs(list: ContentVerb[] = []) {
  verbs.splice(0, verbs.length, ...base.verbs);
  for (const [target, original] of [[traps, base.traps], [examples, base.examples], [extra, base.extra]] as const) {
    for (const k of Object.keys(target)) delete (target as Record<string, unknown>)[k];
    Object.assign(target, original);
  }
  downloaded = list;
  merge(list);
  merge(mine);
  useContent.setState((x) => ({ revision: x.revision + 1 }));
}

export const loadContent = async () => {
  for (const old of ['trabajo', 'diario']) await packs.remove(old); // paquetes retirados
  setMine(await myVerbs.all());
  const stored = (await packs.all()).find((p) => p.id === CONTENT_ID);
  if (stored) applyVerbs(stored.verbs);
};

export async function checkUpdate(): Promise<string> {
  const res = await fetch(URL_, { cache: 'no-store', signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`Error ${res.status}`);
  const c = Content.parse(await res.json());
  const current = (await packs.all()).find((p) => p.id === CONTENT_ID);
  if (current?.version === c.version) return `Ya tienes la última versión (${c.version}).`;
  await packs.put([{ id: CONTENT_ID, version: c.version, questions: toQuestions(c), verbs: c.verbs }]);
  applyVerbs(c.verbs);
  return `Actualizado a la versión ${c.version}: ${c.verbs.length} verbos y ${c.questions.length} ejercicios.`;
}

export async function factoryReset() {
  for (const p of await packs.all()) await packs.remove(p.id);
  applyVerbs();
}
