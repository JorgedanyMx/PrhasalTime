import { useState } from 'react';
import { FileSpreadsheet, FolderOpen, Save, SaveAll, Table, Trash2, Upload, X } from './icons';
import { fromCsv, parseCsv, toCsv, validate } from '../core/io/io';
import { parseBackup } from '../core/io/backup';
import { backupJson, safetyCopy, save, saveAs } from '../core/io/files';
import { custom, resetProgress, restore } from '../core/storage/progress';
import { loadContent } from '../core/io/content';
import { useUi } from '../stores/ui';
import { Sheet } from './Sheet';

const tool = 'retro flex min-h-20 flex-col items-center justify-center gap-1 p-2 text-sm';

export function Data() {
  const [csv, setCsv] = useState('');
  const [message, setMessage] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [rows, setRows] = useState<{ rows: string[][]; errors: string[] }>({ rows: [], errors: [] });
  const { detail, open, back } = useUi();
  const run = (job: () => Promise<string>) => job().then(setMessage).catch((e: unknown) => setMessage(e instanceof Error && e.message === 'cancelado' ? 'Cancelado.' : 'No se pudo completar.'));
  const close = () => { setConfirm(false); useUi.setState({ overlay: null }); };

  async function load(file: File) {
    const text = await file.text();
    if (!text.trim().startsWith('{')) { setCsv(text); return `${file.name}: revisa la hoja e importa.`; }
    // Un respaldo JSON se aplica al momento.
    const data = parseBackup(text), q = validate(data.questions);
    await restore({ custom: q.valid, saved: data.saved, review: data.reviews, log: data.log, progress: data.progress, note: data.notes, myverb: data.myVerbs, route: data.routes });
    await loadContent();
    const bad = q.errors.length + data.errors.length;
    return `Respaldo cargado: ${q.valid.length} ejercicios, ${data.saved.length} verbos, ${data.log.length} respuestas${bad ? `, ${bad} filas con errores` : ''}.`;
  }

  return (
    <section className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <button className={`${tool} bg-slate-900 text-ink`} onClick={() => run(async () => `Guardado en ${await save(await backupJson())}`)}><Save aria-hidden />Guardar</button>
        <button className={`${tool} bg-slate-900 text-ink`} onClick={() => run(async () => { await saveAs('phrasalflow.json', await backupJson(), 'application/json'); return 'Archivo guardado.'; })}><SaveAll aria-hidden />Guardar como</button>
        <label className={`${tool} bg-slate-900 text-ink`}><FolderOpen aria-hidden />Abrir
          <input type="file" accept=".csv,.json" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void run(() => load(f)); }} />
        </label>
        <button className={`${tool} bg-slate-700`} onClick={() => run(async () => { await saveAs('mis-ejercicios.csv', '\uFEFF' + toCsv(await custom.all()), 'text/csv'); return 'CSV guardado.'; })}><FileSpreadsheet aria-hidden />Exportar CSV</button>
      </div>
      {csv && (
        <div className="grid grid-cols-2 gap-3">
          <button className={`${tool} bg-slate-700`} onClick={() => { const r = fromCsv(csv); setRows({ rows: parseCsv(toCsv(r.valid)), errors: r.errors }); open('hoja'); }}><Table aria-hidden />Ver hoja</button>
          <button className={`${tool} bg-slate-700`} onClick={() => run(async () => {
            const r = fromCsv(csv);
            await restore({ custom: r.valid, saved: [], review: [], log: [], progress: [], note: [] });
            setCsv('');
            return `${r.valid.length} ejercicios importados, ${r.errors.length} errores.`;
          })}><Upload aria-hidden />Importar CSV</button>
        </div>
      )}
      <button className={`${tool} w-full bg-slate-900 text-ink`} onClick={() => { setConfirm(true); useUi.setState({ overlay: close }); }}><Trash2 aria-hidden />Reiniciar progreso</button>
      {message && <p role="status" className="retro break-all bg-white p-3 text-black">{message}</p>}
      {confirm && (
        <div className="fixed inset-0 z-30 grid place-items-center bg-black/70 p-6">
          <div role="alertdialog" aria-label="Confirmar reinicio" className="retro pop w-full max-w-sm space-y-4 bg-slate-800 p-4 text-ink">
            <p className="font-toon text-2xl">¿Reiniciar progreso?</p>
            <p>Se borrarán XP, racha, aciertos y repasos. Tus ejercicios y verbos guardados se conservan. Antes se crea una copia en Documentos/PhrasalFlow.</p>
            <div className="grid grid-cols-2 gap-3">
              <button className={`${tool} bg-white text-black`} onClick={close}><X aria-hidden />Cancelar</button>
              <button className={`${tool} bg-slate-900 text-ink`} onClick={() => { close(); void safetyCopy().then(resetProgress).then(() => setMessage('Progreso reiniciado.')).catch(() => setMessage('No se reinició: falló la copia o el borrado.')); }}><Trash2 aria-hidden />Reiniciar</button>
            </div>
          </div>
        </div>
      )}
      {detail === 'hoja' && <Sheet {...rows} onClose={back} />}
    </section>
  );
}
