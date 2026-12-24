import { CapacitorSQLite, SQLiteConnection } from '@capacitor-community/sqlite';
import type { Progress, StorageAdapter } from './progress';

const NAME = 'phrasalflow';

/** Abre la base, aplica migraciones y copia el progreso previo de IndexedDB si está vacía. */
export async function openSqlite(previous: () => Promise<Progress[]>): Promise<StorageAdapter> {
  const sqlite = new SQLiteConnection(CapacitorSQLite);
  await sqlite.addUpgradeStatement(NAME, [{ toVersion: 1, statements: [
    'CREATE TABLE IF NOT EXISTS progress (questionId TEXT PRIMARY KEY, correct INTEGER NOT NULL, wrong INTEGER NOT NULL);',
  ] }]);
  await sqlite.checkConnectionsConsistency();
  const exists = (await sqlite.isConnection(NAME, false)).result;
  const db = exists ? await sqlite.retrieveConnection(NAME, false) : await sqlite.createConnection(NAME, false, 'no-encryption', 1, false);
  await db.open();
  const all = async () => ((await db.query('SELECT * FROM progress')).values ?? []) as Progress[];

  if ((await all()).length === 0) {
    const old = await previous();
    if (old.length) await db.executeSet(old.map((p) => ({ statement: 'INSERT INTO progress VALUES (?,?,?)', values: [p.questionId, p.correct, p.wrong] })));
  }
  return {
    all,
    restore: async (rows) => {
      if (rows.length) await db.executeSet(rows.map((p) => ({ statement: 'INSERT OR REPLACE INTO progress VALUES (?,?,?)', values: [p.questionId, p.correct, p.wrong] })));
    },
    record: async (id, ok) => {
      await db.run('INSERT INTO progress VALUES (?,?,?) ON CONFLICT(questionId) DO UPDATE SET correct = correct + excluded.correct, wrong = wrong + excluded.wrong',
        [id, ok ? 1 : 0, ok ? 0 : 1]);
    },
  };
}
