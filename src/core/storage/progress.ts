import { Capacitor } from '@capacitor/core';
import Dexie, { type Table } from 'dexie';
import type { OnlineEntry } from '../lookup/online';

export interface Progress { questionId: string; correct: number; wrong: number }
export interface StorageAdapter {
  all(): Promise<Progress[]>;
  record(questionId: string, ok: boolean): Promise<void>;
}

const db = new Dexie('phrasalflow') as Dexie & { progress: Table<Progress, string> };
db.version(1).stores({ progress: 'questionId' });
db.version(2).stores({ saved: 'lemma' });
const savedTable = () => db.table<OnlineEntry, string>('saved');
export const saved = {
  all: () => savedTable().toArray(),
  put: (e: OnlineEntry) => savedTable().put(e),
  remove: (lemma: string) => savedTable().delete(lemma),
};

const web: StorageAdapter = {
  all: () => db.progress.toArray(),
  record: (questionId, ok) => db.transaction('rw', db.progress, async () => {
    const p = (await db.progress.get(questionId)) ?? { questionId, correct: 0, wrong: 0 };
    await db.progress.put({ ...p, correct: p.correct + (ok ? 1 : 0), wrong: p.wrong + (ok ? 0 : 1) });
  }),
};

let native: Promise<StorageAdapter> | undefined;
function adapter(): Promise<StorageAdapter> {
  if (!Capacitor.isNativePlatform()) return Promise.resolve(web);
  native ??= import('./sqlite').then((m) => m.openSqlite(web.all)).catch((e: unknown) => { native = undefined; throw e; });
  return native;
}

export const storage: StorageAdapter = {
  all: async () => (await adapter()).all(),
  record: async (id, ok) => (await adapter()).record(id, ok),
};
