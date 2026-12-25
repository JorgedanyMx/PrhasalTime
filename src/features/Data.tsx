import { useState } from 'react';
import { FileSpreadsheet, FolderOpen, Save, Table, Upload } from 'lucide-react';
import { useUi } from '../stores/ui';
import { backupJson, saveFile } from '../core/io/files';
import { Sheet } from './Sheet';
import { fromCsv, parseCsv, toCsv, validate } from '../core/io/io';
import { custom, log, restore, reviews, saved, storage } from '../core/storage/progress';
import { parseBackup } from '../core/io/backup';
import { btn, field } from './Exercise';

type Conflict = 'omitir' | 'sobrescribir' | 'copiar';

export function Data() {
  const [text, setText] = useState('');
  const [message, setMessage] = useState('');
  const [mode, setMode] = useState<Conflict>('omitir');
  const run = (job: () => Promise<string>) => job().then(setMessage).catch(() => setMessage('No se pudo completar. Revisa el formato.'));
  const [rows, setRows] = useState<{ rows: string[][]; errors: string[] }>({ rows: [], errors: [] });
  const { detail, open, back } = useUi();
  const preview = () => run(async () => {
    const r = await read();
    setRows({ rows: parseCsv(toCsv(r.valid)), errors: r.errors });
    open('hoja');
    return `${r.valid.length} ejercicios, ${r.saved.length} verbos, ${r.log.length} respuestas en el historial.`;
  });
  async function read() {
    if (!text.trim().startsWith('{')) return { ...fromCsv(text), saved: [], progress: [], reviews: [], log: [] };
    const data = parseBackup(text);
    const q = validate(data.questions);
    return { ...data, valid: q.valid, errors: [...q.errors, ...data.errors] };
  }
  async function review() {
    const r = await read();
    const ids = new Set((await custom.all()).map((q) => q.id));
    const dup = r.valid.filter((q) => ids.has(q.id)).length;
    const summary = `${r.valid.length - dup} nuevos, ${dup} duplicados, ${r.saved.length} verbos, ${r.errors.length} errores. ${r.errors.join(' · ')}`;
    await restore({
      custom: r.valid.flatMap((q) => !ids.has(q.id) || mode === 'sobrescribir' ? [q] : mode === 'copiar' ? [{ ...q, id: crypto.randomUUID() }] : []),
      saved: r.saved, review: r.reviews, log: r.log, progress: r.progress,
    });
    return `Importado: ${summary}`;
  }
  const tool = 'flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl bg-slate-700 p-2 text-xs';
  return (
    <section className="space-y-2">
      <div className="grid grid-cols-3 gap-2">
        <button className={tool} onClick={() => run(async () => { await saveFile('phrasalflow-respaldo.json', await backupJson()); return 'Archivo listo.'; })}><Save aria-hidden />Guardar</button>
        <button className={tool} onClick={() => run(async () => { await saveFile('mis-ejercicios.csv', '\uFEFF' + toCsv(await custom.all())); return 'Archivo listo.'; })}><FileSpreadsheet aria-hidden />CSV</button>
        <label className={tool}><FolderOpen aria-hidden />Abrir
          <input type="file" accept=".csv,.json" className="sr-only" onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ''; if (file) void run(async () => { setText(await file.text()); return `Cargado: ${file.name}`; }); }} />
        </label>
      </div>
      {text && (
        <>
          <div className="grid grid-cols-3 gap-2">
            {(['omitir', 'sobrescribir', 'copiar'] as const).map((m) => <button key={m} aria-pressed={mode === m} className={`${tool} ${mode === m ? 'ring-2 ring-particle' : ''}`} onClick={() => setMode(m)}>{m}</button>)}
            <button className={tool} onClick={preview}><Table aria-hidden />Ver hoja</button>
            <button className={tool} onClick={() => run(() => review())}><Upload aria-hidden />Importar</button>
          </div>
        </>
      )}
      {message && <p role="status">{message}</p>}
      {detail === 'hoja' && <Sheet {...rows} onClose={back} />}
    </section>
  );
}
