import { z } from 'zod';
import { fromCsv } from './io';
import { packs } from '../storage/progress';

const BASE = 'https://raw.githubusercontent.com/JorgedanyMx/PrhasalTime/main/packs/';
export const Catalog = z.array(z.object({ id: z.string(), title: z.string(), version: z.string(), file: z.string().regex(/^[\w-]+\.csv$/), count: z.number(), kb: z.number() }));
export type PackInfo = z.infer<typeof Catalog>[number];

async function get(file: string) {
  const res = await fetch(BASE + file, { cache: 'no-store', signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`Error ${res.status}`);
  return res.text();
}
export const catalog = async () => Catalog.parse(JSON.parse(await get('index.json')));

export function toQuestions(packId: string, csv: string) {
  const { valid, errors } = fromCsv(csv);
  if (errors.length || !valid.length) throw new Error('Paquete dañado');
  return valid.map((q) => ({ ...q, id: `${packId}-${q.id}`, source: 'official_pack' as const, packId }));
}
export async function install(p: PackInfo) {
  await packs.put([{ id: p.id, version: p.version, questions: toQuestions(p.id, await get(p.file)) }]);
}
