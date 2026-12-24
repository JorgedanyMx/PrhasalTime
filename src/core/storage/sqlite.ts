import { CapacitorSQLite, SQLiteConnection } from '@capacitor-community/sqlite';
import type { Progress } from './progress';

const NAME = 'phrasalflow';
export type Doc = { collection: string; id: string; value: unknown };
export const docStatement = (d: Doc, verb = 'REPLACE') => ({ statement: `INSERT OR ${verb} INTO docs VALUES (?,?,?)`, values: [d.collection, d.id, JSON.stringify(d.value)] });
export const progressStatement = (p: Progress) => ({ statement: 'INSERT OR REPLACE INTO progress VALUES (?,?,?)', values: [p.questionId, p.correct, p.wrong] });

/** Abre la base, migra el esquema y copia una sola vez lo que había en IndexedDB (sin borrarlo). */
export async function openSqlite(previous: () => Promise<{ progress: Progress[]; docs: Doc[] }>) {
  const sqlite = new SQLiteConnection(CapacitorSQLite);
  await sqlite.addUpgradeStatement(NAME, [
    { toVersion: 1, statements: ['CREATE TABLE IF NOT EXISTS progress (questionId TEXT PRIMARY KEY, correct INTEGER NOT NULL, wrong INTEGER NOT NULL);'] },
    { toVersion: 2, statements: [
      'CREATE TABLE IF NOT EXISTS docs (collection TEXT NOT NULL, id TEXT NOT NULL, json TEXT NOT NULL, PRIMARY KEY (collection, id));',
      'CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY);',
    ] },
  ]);
  await sqlite.checkConnectionsConsistency();
  const exists = (await sqlite.isConnection(NAME, false)).result;
  const db = exists ? await sqlite.retrieveConnection(NAME, false) : await sqlite.createConnection(NAME, false, 'no-encryption', 2, false);
  await db.open();

  if (!(await db.query("SELECT key FROM meta WHERE key = 'idb'")).values?.length) {
    const old = await previous();
    const hasProgress = (await db.query('SELECT 1 FROM progress LIMIT 1')).values?.length;
    await db.executeSet([ // una sola transacción: si falla, se reintenta al volver a abrir
      ...(hasProgress ? [] : old.progress.map(progressStatement)),
      ...old.docs.map((d) => docStatement(d, 'IGNORE')),
      { statement: "INSERT INTO meta VALUES ('idb')", values: [] },
    ]);
  }
  return db;
}
