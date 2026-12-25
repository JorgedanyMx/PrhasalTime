import { Capacitor, registerPlugin } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { custom, log, myVerbs, notes, routes, onChange, reviews, saved, storage } from '../storage/progress';

export const backupJson = async () => JSON.stringify({ questions: await custom.all(), saved: await saved.all(), progress: await storage.all(), reviews: await reviews.all(), log: await log.all(), notes: await notes.all(), myVerbs: await myVerbs.all(), routes: await routes.all() });

const SaveAs = registerPlugin<{ save(o: { name: string; data: string; mime: string }): Promise<void> }>('SaveAs');

function download(name: string, data: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([data]));
  a.download = name;
  a.click();
}

/** Guarda directamente en Documentos y devuelve la ruta. */
export async function save(data: string): Promise<string> {
  const name = backupName().replace('respaldo-', 'guardado-');
  if (!Capacitor.isNativePlatform()) { download('phrasalflow.json', data); return 'Descargas'; }
  await Filesystem.writeFile({ path: name, data, directory: Directory.Documents, encoding: Encoding.UTF8, recursive: true });
  return `Documentos/${name}`;
}

/** Abre el selector de Android para elegir carpeta y nombre. */
export async function saveAs(name: string, data: string, mime: string) {
  if (!Capacitor.isNativePlatform()) return download(name, data);
  await SaveAs.save({ name, data, mime });
}

/** Copia de seguridad que el respaldo automático no sobrescribe. */
export async function safetyCopy() {
  if (!Capacitor.isNativePlatform()) return;
  await Filesystem.writeFile({ path: `PhrasalFlow/antes-de-reiniciar-${Date.now()}.json`, data: await backupJson(), directory: Directory.Documents, encoding: Encoding.UTF8, recursive: true });
}

/** Cada instalación usa su propio archivo: así una app recién instalada no pisa un respaldo anterior. */
function backupName() {
  let id = localStorage.getItem('install');
  if (!id) localStorage.setItem('install', (id = new Date().toISOString().slice(0, 10) + '-' + Math.random().toString(36).slice(2, 6)));
  return `PhrasalFlow/respaldo-${id}.json`;
}

export function startAutoBackup(onError: () => void) {
  if (!Capacitor.isNativePlatform()) return;
  let timer: ReturnType<typeof setTimeout>;
  onChange(() => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      backupJson()
        .then((data) => Filesystem.writeFile({ path: backupName(), data, directory: Directory.Documents, encoding: Encoding.UTF8, recursive: true }))
        .catch(onError);
    }, 800);
  });
}
