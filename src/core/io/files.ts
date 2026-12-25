import { Capacitor } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { custom, log, onChange, reviews, saved, storage } from '../storage/progress';

export const backupJson = async () => JSON.stringify({ questions: await custom.all(), saved: await saved.all(), progress: await storage.all(), reviews: await reviews.all(), log: await log.all() });

/** En Android abre el menú de compartir/guardar; en el navegador descarga el archivo. */
export async function saveFile(name: string, data: string) {
  if (!Capacitor.isNativePlatform()) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([data]));
    a.download = name;
    a.click();
    return;
  }
  const { uri } = await Filesystem.writeFile({ path: name, data, directory: Directory.Cache, encoding: Encoding.UTF8 });
  await Share.share({ title: name, files: [uri] });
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
