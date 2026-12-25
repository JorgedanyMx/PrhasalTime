import { z } from 'zod';

const int = z.number().int().nonnegative(), s = z.string().min(1);
const date = z.string().refine((v) => !Number.isNaN(Date.parse(v)), 'Fecha inválida');
const web = z.url({ protocol: /^https?$/ });

export const Saved = z.object({ lemma: s, ipa: z.string().optional(), url: web,
  senses: z.array(z.object({ definition: s, example: z.string().optional() })),
  sentences: z.array(z.object({ id: z.number(), en: s, es: z.string().optional() })) });
export const Progress = z.object({ questionId: s, correct: int, wrong: int });
export const Review = z.object({ itemId: s, isLeech: z.boolean(), card: z.object({
  due: date.transform((v) => new Date(v)), last_review: date.transform((v) => new Date(v)).optional(),
  stability: z.number(), difficulty: z.number(), elapsed_days: z.number(), scheduled_days: z.number(),
  learning_steps: int, reps: int, lapses: int, state: z.number().int().min(0).max(3) }) });
export const Log = z.object({ id: s, day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), exam: s, ok: z.boolean(), xp: int.optional() });

export const Note = z.object({ lemma: s, fav: z.boolean(), text: z.string() });

export const Route = z.object({ id: s, name: s, lemmas: z.array(s), ids: z.array(s) });
export const MyVerb = z.object({ lemma: s, es: s, formal: s, example: s, exampleEs: s, separable: z.boolean(), ipa: z.string(), trap: z.string(), examples: z.array(z.tuple([z.string(), z.string()])) });

const Backup = z.object({ questions: z.array(z.unknown()).default([]), saved: z.array(z.unknown()).default([]),
  progress: z.array(z.unknown()).default([]), reviews: z.array(z.unknown()).default([]), log: z.array(z.unknown()).default([]), notes: z.array(z.unknown()).default([]), myVerbs: z.array(z.unknown()).default([]), routes: z.array(z.unknown()).default([]) });

/** Valida cada fila del respaldo antes de escribir nada. */
export function parseBackup(text: string) {
  const data = Backup.parse(JSON.parse(text));
  const errors: string[] = [];
  function rows<T>(name: string, schema: z.ZodType<T>, list: unknown[]): T[] {
    return list.flatMap((item, i) => {
      const r = schema.safeParse(item);
      if (r.success) return [r.data];
      errors.push(`${name}, fila ${i + 1}: datos inválidos`);
      return [];
    });
  }
  return { questions: data.questions, errors, saved: rows('Verbos', Saved, data.saved), progress: rows('Progreso', Progress, data.progress),
    reviews: rows('Repasos', Review, data.reviews), log: rows('Historial', Log, data.log), notes: rows('Notas', Note, data.notes), myVerbs: rows('Mis verbos', MyVerb, data.myVerbs), routes: rows('Rutas', Route, data.routes) };
}
