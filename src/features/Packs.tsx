import { useEffect, useState } from 'react';
import { Check, Download, RefreshCw, RotateCcw, Trash2, X } from 'lucide-react';
import { catalog, install, type PackInfo } from '../core/io/packs';
import { packs, type Pack } from '../core/storage/progress';
import { checkUpdate, CONTENT_ID, factoryReset } from '../core/io/content';
import { useUi } from '../stores/ui';
import { IconButton } from './IconButton';

export function Packs() {
  const [list, setList] = useState<PackInfo[]>([]);
  const [mine, setMine] = useState<Pack[]>([]);
  const [busy, setBusy] = useState('');
  const [message, setMessage] = useState('');
  const [confirm, setConfirm] = useState(false);
  const close = () => { setConfirm(false); useUi.setState({ overlay: null }); };
  const reload = () => packs.all().then((l) => setMine(l.filter((p) => p.id !== CONTENT_ID)));
  const refresh = () => { setMessage(''); catalog().then(setList).catch(() => setMessage('No se pudo consultar el catálogo. Revisa la conexión.')); };
  useEffect(() => { reload().catch(() => setMessage('No se pudo leer lo instalado.')); refresh(); }, []);
  const run = (id: string, job: () => Promise<unknown>) => {
    setBusy(id); setMessage('');
    job().then(reload).catch((e: unknown) => setMessage(e instanceof Error && e.name === 'QuotaExceededError' ? 'No hay espacio suficiente.' : 'No se pudo completar.')).finally(() => setBusy(''));
  };
  // Lo instalado se muestra aunque no haya conexión.
  const rows = [...list, ...mine.filter((m) => !list.some((p) => p.id === m.id)).map((m) => ({ id: m.id, title: m.id, version: m.version, file: '', count: m.questions.length, kb: 1 }))];
  return (
    <section className="space-y-3">
      <button className="retro flex min-h-14 w-full items-center justify-center gap-2 bg-ink text-cream" disabled={!!busy} onClick={() => run(CONTENT_ID, () => checkUpdate().then(setMessage))}>
        <RefreshCw aria-hidden />{busy === CONTENT_ID ? 'Buscando…' : 'Buscar actualizaciones'}
      </button>
      <button className="retro flex min-h-14 w-full items-center justify-center gap-2 bg-slate-800" disabled={!!busy} onClick={() => { setConfirm(true); useUi.setState({ overlay: close }); }}>
        <RotateCcw aria-hidden />Restaurar contenido original
      </button>
      {confirm && (
        <div className="fixed inset-0 z-30 grid place-items-center bg-black/70 p-6">
          <div role="alertdialog" aria-label="Restaurar contenido" className="retro pop w-full max-w-sm space-y-4 bg-slate-800 p-4">
            <p>Se quitarán las actualizaciones y paquetes descargados. Tus ejercicios, notas y progreso se conservan.</p>
            <div className="flex justify-around">
              <IconButton icon={X} label="Cancelar" onClick={close} />
              <IconButton icon={Check} label="Restaurar" onClick={() => { close(); run('reset', () => factoryReset().then(() => setMessage('Contenido original restaurado.'))); }} />
            </div>
          </div>
        </div>
      )}
      {rows.map((p) => {
        const have = mine.find((m) => m.id === p.id);
        const update = have && have.version !== p.version;
        return (
          <article key={p.id} className="retro flex items-center gap-2 bg-slate-800 p-3">
            <div className="flex-1"><h2>{p.title}</h2><p className="text-sm">{p.count} ejercicios · {p.kb} KB · v{p.version} · {busy === p.id ? 'Descargando…' : update ? 'Actualización' : have ? 'Instalado' : 'No descargado'}</p></div>
            {(!have || update) && <IconButton icon={Download} label={`Descargar ${p.title}`} disabled={!!busy} onClick={() => run(p.id, () => install(p))} />}
            {have && <IconButton icon={Trash2} label={`Eliminar ${p.title}`} disabled={!!busy} onClick={() => run(p.id, () => packs.remove(p.id))} />}
          </article>
        );
      })}
      {message && <p role="alert" className="retro bg-slate-800 p-3">{message}</p>}
      <IconButton icon={RefreshCw} label="Actualizar catálogo" onClick={refresh} />
    </section>
  );
}
