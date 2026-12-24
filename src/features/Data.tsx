import { useState } from 'react';
import { fromCsv, toCsv, validate } from '../core/io/io';
import { custom, log, reviews, saved, storage, type Progress } from '../core/storage/progress';
import type { OnlineEntry } from '../core/lookup/online';
import { btn, field } from './Exercise';

type Conflict = 'omitir' | 'sobrescribir' | 'copiar';

export function Data() {
  const [text, setText] = useState('');
  const [message, setMessage] = useState('');
  const [mode, setMode] = useState<Conflict>('omitir');
  const run = (job: () => Promise<string>) => job().then(setMessage).catch(() => setMessage('No se pudo completar. Revisa el formato.'));
  const exportJson = async () => {
    setText(JSON.stringify({ questions: await custom.all(), saved: await saved.all(), progress: await storage.all(), reviews: await reviews.all(), log: await log.all() }));
    return 'Respaldo generado. Cópialo y guárdalo.';
  };
  async function read() {
    if (!text.trim().startsWith('{')) return { ...fromCsv(text), saved: [] as OnlineEntry[], progress: [] as Progress[] };
    const data = JSON.parse(text) as { questions?: unknown[]; saved?: OnlineEntry[]; progress?: Progress[] };
    return { ...validate(data.questions ?? []), saved: data.saved ?? [], progress: data.progress ?? [] };
  }
  async function review(write: boolean) {
    const r = await read();
    const ids = new Set((await custom.all()).map((q) => q.id));
    const dup = r.valid.filter((q) => ids.has(q.id)).length;
    const summary = `${r.valid.length - dup} nuevos, ${dup} duplicados, ${r.saved.length} verbos, ${r.errors.length} errores. ${r.errors.join(' · ')}`;
    if (!write) return `Vista previa: ${summary}`;
    await custom.put(r.valid.flatMap((q) => !ids.has(q.id) || mode === 'sobrescribir' ? [q] : mode === 'copiar' ? [{ ...q, id: crypto.randomUUID() }] : []));
    for (const e of r.saved) await saved.put(e);
    await storage.restore(r.progress);
    if (text.trim().startsWith('{')) {
      const extra = JSON.parse(text) as { reviews?: Parameters<typeof reviews.put>[0]; log?: Parameters<typeof log.put>[0] };
      await reviews.put(extra.reviews ?? []);
      await log.put(extra.log ?? []);
    }
    return `Importado: ${summary}`;
  }
  return (
    <section className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <button className={btn} onClick={() => run(exportJson)}>Exportar respaldo JSON</button>
        <button className={btn} onClick={() => run(async () => { setText(toCsv(await custom.all())); return 'CSV de tus ejercicios.'; })}>Exportar CSV</button>
        <button className={btn} onClick={() => run(async () => { await navigator.clipboard.writeText(text); return 'Copiado.'; })}>Copiar</button>
        <button className={btn} onClick={() => setText('questionType,examFramework,cefrLevel,promptEs,acceptedAnswers,options,keyword,explanationEs\nopen-cloze,general,B1,Turn ___ the light.,off,,,Turn off = apagar.')}>Ejemplo CSV</button>
      </div>
      <input type="file" accept=".csv,.json" aria-label="Archivo" onChange={(e) => { const file = e.target.files?.[0]; if (file) void run(async () => { setText(await file.text()); return 'Archivo cargado.'; }); }} />
      <textarea aria-label="Datos" rows={8} className={field} value={text} onChange={(e) => setText(e.target.value)} />
      <select aria-label="Duplicados" className={field} value={mode} onChange={(e) => setMode(e.target.value as Conflict)}>
        <option value="omitir">Omitir duplicados</option><option value="sobrescribir">Sobrescribir</option><option value="copiar">Crear copia</option>
      </select>
      <div className="flex gap-2">
        <button className={btn} onClick={() => run(() => review(false))}>Vista previa</button>
        <button className={btn} onClick={() => run(() => review(true))}>Importar</button>
      </div>
      {message && <p role="status">{message}</p>}
    </section>
  );
}
