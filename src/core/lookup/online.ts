import { z } from 'zod';

interface Sense { definition: string; examples?: string[]; subsenses?: Sense[] }
const Sense: z.ZodType<Sense> = z.lazy(() => z.object({ definition: z.string(), examples: z.array(z.string()).optional(), subsenses: z.array(Sense).optional() }));
export const Dictionary = z.object({
  entries: z.array(z.object({ partOfSpeech: z.string(), pronunciations: z.array(z.object({ text: z.string().optional() })).optional(), senses: z.array(Sense) })),
  source: z.object({ url: z.url() }).optional(),
});
const Tatoeba = z.object({ data: z.array(z.object({ id: z.number(), text: z.string(), translations: z.array(z.unknown()).optional() })) });
const Translation = z.object({ text: z.string(), lang: z.literal('spa') });

export interface OnlineEntry {
  lemma: string; ipa?: string; url: string;
  senses: { definition: string; example?: string }[];
  sentences: { id: number; en: string; es?: string }[];
}

export function toEntry(lemma: string, raw: unknown): OnlineEntry {
  const d = Dictionary.parse(raw);
  const verbs = d.entries.filter((e) => e.partOfSpeech.includes('verb'));
  const senses = verbs.flatMap((e) => e.senses).slice(0, 6).map((s) => ({ definition: s.definition, example: s.examples?.[0] }));
  if (!senses.length) throw new Error('No se encontró como verbo en el diccionario.');
  return { lemma, senses, sentences: [], ipa: verbs.flatMap((e) => e.pronunciations ?? []).find((p) => p.text)?.text,
    url: d.source?.url ?? `https://en.wiktionary.org/wiki/${encodeURIComponent(lemma.replace(/ /g, '_'))}` };
}

async function getJson(url: string, signal: AbortSignal): Promise<unknown> {
  const res = await fetch(url, { signal: AbortSignal.any ? AbortSignal.any([signal, AbortSignal.timeout(8000)]) : signal });
  if (res.status === 429) throw new Error('Demasiadas consultas. Inténtalo más tarde.');
  if (!res.ok) throw new Error(`El servicio respondió con error ${res.status}.`);
  return res.json();
}

const cache = new Map<string, OnlineEntry>();

export async function lookup(lemma: string, signal: AbortSignal): Promise<OnlineEntry> {
  const hit = cache.get(lemma);
  if (hit) return hit;
  const entry = toEntry(lemma, await getJson(`https://freedictionaryapi.com/api/v1/entries/en/${encodeURIComponent(lemma)}`, signal));
  try {
    const q = encodeURIComponent(`"${lemma}"`);
    const t = Tatoeba.parse(await getJson(`https://api.tatoeba.org/v1/sentences?lang=eng&q=${q}&trans%3Alang=spa&sort=relevance&limit=3`, signal));
    entry.sentences = t.data.slice(0, 3).map((s) => ({ id: s.id, en: s.text,
      es: (s.translations ?? []).flat().map((x) => Translation.safeParse(x)).find((r) => r.success)?.data?.text }));
  } catch { /* las oraciones son complementarias */ }
  cache.set(lemma, entry);
  return entry;
}
