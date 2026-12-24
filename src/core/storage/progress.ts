import { Capacitor } from '@capacitor/core';
import Dexie, { type Table } from 'dexie';
import type { Review } from '../fsrs/schedule';
import type { LogEntry } from '../fsrs/stats';
import type { ExamQuestion } from '../../types/schemas';
import type { OnlineEntry } from '../lookup/online';

export interface Progress { questionId: string; correct: number; wrong: number }
export interface StorageAdapter {
  all(): Promise<Progress[]>;
  record(questionId: string, ok: boolean): Promise<void>;
  restore(rows: Progress[]): Promise<void>;
}

const db = new Dexie('phrasalflow') as Dexie & { progress: Table<Progress, string> };
db.version(1).stores({ progress: 'questionId' });
db.version(2).stores({ saved: 'lemma' });
const savedTable = () => db.table<OnlineEntry, string>('saved');
db.version(3).stores({ custom: 'id' });
const customTable = () => db.table<ExamQuestion, string>('custom');
export const custom = {
  all: () => customTable().toArray(),
  put: (list: ExamQuestion[]) => customTable().bulkPut(list),
  remove: (id: string) => customTable().delete(id),
};
db.version(4).stores({ review: 'itemId', log: 'id' });
export const reviews = { all: () => db.table<Review, string>('review').toArray(), put: (list: Review[]) => db.table<Review, string>('review').bulkPut(list) };
export const log = { all: () => db.table<LogEntry, string>('log').toArray(), put: (list: LogEntry[]) => db.table<LogEntry, string>('log').bulkPut(list) };
export const saved = {
  all: () => savedTable().toArray(),
  put: (e: OnlineEntry) => savedTable().put(e),
  remove: (lemma: string) => savedTable().delete(lemma),
};

const web: StorageAdapter = {
  all: () => db.progress.toArray(),
  restore: async (rows) => { await db.progress.bulkPut(rows); },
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
  restore: async (rows) => (await adapter()).restore(rows),
};
