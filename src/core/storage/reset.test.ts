import 'fake-indexeddb/auto';
import { expect, test } from 'vitest';
import { log, resetProgress, saved, storage } from './progress';

test('reiniciar borra el progreso y conserva lo guardado', async () => {
  await storage.record('seed-1', true);
  await log.put([{ id: '1', day: '2026-12-24', exam: 'toeic', ok: true }]);
  await saved.put([{ lemma: 'give in', url: 'https://en.wiktionary.org', senses: [], sentences: [] }]);
  await resetProgress();
  expect([(await storage.all()).length, (await log.all()).length, (await saved.all()).length]).toEqual([0, 0, 1]);
});
