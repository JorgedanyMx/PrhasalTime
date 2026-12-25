import { Capacitor } from '@capacitor/core';
import Dexie, { type Table } from 'dexie';
import type { ExamQuestion } from '../../types/schemas';
import type { OnlineEntry } from '../lookup/online';
import type { Review } from '../fsrs/schedule';
import type { LogEntry } from '../fsrs/stats';
import { docStatement, openSqlite, progressStatement, type Doc } from './sqlite';

export interface Progress { questionId: string; correct: number; wrong: number }
export interface Note { lemma: string; fav: boolean; text: string }
export interface Pack { id: string; version: string; questions: ExamQuestion[]; verbs?: import('../io/content').ContentVerb[] }
export interface Route { id: string; name: string; lemmas: string[]; ids: string[] }
interface Docs { myverb: import('../io/content').ContentVerb; route: Route; pack: Pack; note: Note; custom: ExamQuestion; saved: OnlineEntry; review: Review; log: LogEntry }
const keys = { custom: 'id', saved: 'lemma', review: 'itemId', log: 'id', note: 'lemma', pack: 'id', myverb: 'lemma', route: 'id' } as const;
const names = Object.keys(keys) as (keyof Docs)[];

// IndexedDB: base real solo en el navegador; en Android se lee una vez para migrar.
const idb = new Dexie('phrasalflow');
idb.version(1).stores({ progress: 'questionId' });
idb.version(2).stores({ saved: 'lemma' });
idb.version(3).stores({ custom: 'id' });
idb.version(4).stores({ review: 'itemId', log: 'id' });
idb.version(5).stores({ note: 'lemma' });
idb.version(6).stores({ pack: 'id' });
idb.version(7).stores({ myverb: 'lemma', route: 'id' });
const table = <T>(name: string) => idb.table(name) as Table<T, string>;
const idOf = <K extends keyof Docs>(c: K, v: Docs[K]) => String((v as unknown as Record<string, unknown>)[keys[c]]);
const toDocs = <K extends keyof Docs>(c: K, list: Docs[K][]): Doc[] => list.map((value) => ({ collection: c, id: idOf(c, value), value }));

let opening: ReturnType<typeof openSqlite> | undefined;
function native() {
  opening ??= openSqlite(async () => ({
    progress: await table<Progress>('progress').toArray(),
    docs: (await Promise.all(names.map(async (c) => toDocs(c, await table<Docs[typeof c]>(c).toArray())))).flat(),
  })).catch((e: unknown) => { opening = undefined; throw e; });
  return opening;
}
const isNative = () => Capacitor.isNativePlatform();

let changed = () => {};
export const onChange = (listener: () => void) => { changed = listener; };

function collection<K extends keyof Docs>(c: K) {
  return {
    all: async (): Promise<Docs[K][]> => {
      if (!isNative()) return table<Docs[K]>(c).toArray();
      const rows = (await (await native()).query('SELECT json FROM docs WHERE collection = ?', [c])).values ?? [];
      return rows.map((r: { json: string }) => JSON.parse(r.json) as Docs[K]);
    },
    put: async (list: Docs[K][]) => {
      if (!list.length) return;
      if (!isNative()) await table<Docs[K]>(c).bulkPut(list);
      else await (await native()).executeSet(toDocs(c, list).map((d) => docStatement(d)));
      changed();
    },
    remove: async (id: string) => {
      if (!isNative()) await table(c).delete(id);
      else await (await native()).run('DELETE FROM docs WHERE collection = ? AND id = ?', [c, id]);
      changed();
    },
  };
}
export const custom = collection('custom'), saved = collection('saved'), reviews = collection('review'), log = collection('log'), notes = collection('note'), packs = collection('pack'), myVerbs = collection('myverb'), routes = collection('route');

export const storage = {
  all: async (): Promise<Progress[]> => isNative() ? (((await (await native()).query('SELECT * FROM progress')).values ?? []) as Progress[]) : table<Progress>('progress').toArray(),
  record: async (questionId: string, ok: boolean) => {
    if (isNative()) {
      await (await native()).run('INSERT INTO progress VALUES (?,?,?) ON CONFLICT(questionId) DO UPDATE SET correct = correct + excluded.correct, wrong = wrong + excluded.wrong', [questionId, ok ? 1 : 0, ok ? 0 : 1]);
      changed();
      return;
    }
    await idb.transaction('rw', table('progress'), async () => {
      const p = (await table<Progress>('progress').get(questionId)) ?? { questionId, correct: 0, wrong: 0 };
      await table<Progress>('progress').put({ ...p, correct: p.correct + (ok ? 1 : 0), wrong: p.wrong + (ok ? 0 : 1) });
    });
  },
};

/** Restaura un respaldo completo en una sola transacción. */
export async function restore(data: { [K in Exclude<keyof Docs, 'pack' | 'myverb' | 'route'>]: Docs[K][] } & { myverb?: Docs['myverb'][]; route?: Route[] } & { progress: Progress[] }) {
  if (isNative()) {
    const set = [...names.flatMap((c) => toDocs(c, c === 'pack' ? [] : data[c] ?? []).map((d) => docStatement(d))), ...data.progress.map(progressStatement)];
    if (set.length) await (await native()).executeSet(set);
    changed();
    return;
  }
  await idb.transaction('rw', idb.tables, async () => {
    for (const c of names) if (c !== 'pack') await table(c).bulkPut(data[c] ?? []);
    await table('progress').bulkPut(data.progress);
  });
}

/** Borra aciertos, repasos e historial; conserva tus ejercicios y verbos guardados. */
export async function resetProgress() {
  if (isNative()) await (await native()).executeSet([
    { statement: 'DELETE FROM progress', values: [] },
    { statement: "DELETE FROM docs WHERE collection IN ('review','log')", values: [] },
  ]);
  else await idb.transaction('rw', idb.tables, async () => { for (const t of ['progress', 'review', 'log']) await table(t).clear(); });
  changed();
}
