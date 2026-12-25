import { useEffect, useState } from 'react';
import { checkUpdate, factoryReset, setMine, type ContentVerb } from '../core/io/content';
import { myVerbs, routes, type Route } from '../core/storage/progress';
import { useUi } from '../stores/ui';
import { Check, Pencil, PlusCircle, RefreshCw, RotateCcw, Trash2, X } from './icons';
import { IconButton } from './IconButton';
import { Creator } from './Creator';
import { Editor } from './Editor';

const big = 'retro flex min-h-14 w-full items-center justify-center gap-2 bg-slate-900';

export function Content({ say }: { say: (t: string, r: number) => void }) {
  const [creating, setCreating] = useState(false);
  const [manage, setManage] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [mine, setList] = useState<ContentVerb[]>([]);
  const [paths, setPaths] = useState<Route[]>([]);
  const reload = () => Promise.all([myVerbs.all(), routes.all()]).then(([v, r]) => { setList(v); setPaths(r); setMine(v); }).catch(() => setMessage('No se pudo leer tu contenido.'));
  useEffect(() => { void reload(); }, []);
  const close = () => { setConfirm(false); useUi.setState({ overlay: null }); };
  const run = (job: () => Promise<string>) => { setBusy(true); job().then(setMessage).catch(() => setMessage('No se pudo completar. Revisa la conexión.')).finally(() => setBusy(false)); };
  const row = (id: string, label: string, remove: () => Promise<void>) => (
    <div key={id} className="flex items-center justify-between gap-2"><span>{label}</span><IconButton icon={Trash2} label={`Eliminar ${label}`} onClick={() => remove().then(reload).catch(() => setMessage('No se pudo eliminar.'))} /></div>
  );
  return (
    <section className="space-y-3">
      <button className={big} onClick={() => setCreating(true)}><PlusCircle />Crear</button>
      <button className={big} disabled={busy} onClick={() => run(checkUpdate)}><RefreshCw />{busy ? 'Buscando…' : 'Buscar actualizaciones'}</button>
      <button className={big} onClick={() => { setConfirm(true); useUi.setState({ overlay: close }); }}><RotateCcw />Restaurar original</button>
      <button className={big} aria-expanded={manage} onClick={() => setManage(!manage)}><Pencil />Mis ejercicios</button>
      {message && <p role="status" className="retro bg-slate-900 p-3">{message}</p>}
      {manage && <Editor say={say} />}
      {mine.length > 0 && <details><summary className="min-h-12 py-3">Mis verbos ({mine.length})</summary>{mine.map((v) => row(v.lemma, v.lemma, () => myVerbs.remove(v.lemma)))}</details>}
      {paths.length > 0 && <details><summary className="min-h-12 py-3">Mis Rutas ({paths.length})</summary>{paths.map((r) => row(r.id, r.name, () => routes.remove(r.id)))}</details>}
      {confirm && (
        <div className="fixed inset-0 z-30 grid place-items-center bg-black/70 p-6">
          <div role="alertdialog" aria-label="Restaurar contenido" className="retro pop w-full max-w-sm space-y-4 bg-slate-900 p-4">
            <p>Se quitan las actualizaciones descargadas. Tus verbos, ejercicios, rutas y progreso se conservan.</p>
            <div className="flex justify-around">
              <IconButton icon={X} label="Cancelar" onClick={close} />
              <IconButton icon={Check} label="Restaurar" onClick={() => { close(); run(() => factoryReset().then(() => 'Contenido original restaurado.')); }} />
            </div>
          </div>
        </div>
      )}
      {creating && <Creator onClose={() => { setCreating(false); useUi.setState({ overlay: null }); void reload(); }} />}
    </section>
  );
}
