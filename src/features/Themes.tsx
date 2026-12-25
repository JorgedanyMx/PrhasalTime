import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core';
import { useSettings } from '../stores/settings';

// [id, nombre, muestra, oscuro]
const themes: [string, string, string[], boolean][] = [
  ['idiomas', 'Idiomas', ['#b9e6d2', '#ffe5a3', '#ffc4b3'], false], ['lavanda', 'Lavanda', ['#f6efff', '#d9c8ec', '#ffc4b3'], false],
  ['durazno', 'Durazno', ['#fff3e6', '#ffcdbd', '#ffe19a'], false], ['cielo', 'Cielo', ['#d9d0f0', '#cbe8f8', '#b9e6d2'], false],
  ['noche', 'Noche', ['#161321', '#231d35', '#3a2f55'], true], ['bosque', 'Bosque', ['#0f1c18', '#172b24', '#27483b'], true],
  ['vino', 'Vino', ['#20121a', '#311b29', '#54293f'], true], ['oceano', 'Océano', ['#0d1826', '#142538', '#213f5c'], true],
];
const find = (id: string) => themes.find((t) => t[0] === id) ?? themes[0]!;

export function applyTheme(id: string) {
  const [theme, , , dark] = find(id);
  const root = document.documentElement;
  root.dataset.palette = theme;
  root.dataset.mode = dark ? 'dark' : 'light';
  if (Capacitor.isNativePlatform()) SystemBars.setStyle({ style: dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light }).catch(() => undefined);
}

export function Themes() {
  const { palette, update } = useSettings();
  function choose(id: string) {
    const change = () => { applyTheme(id); update({ palette: id }); };
    // Efecto de pasar la hoja; en WebView antiguos cambia sin animación.
    if (document.startViewTransition) document.startViewTransition(change); else change();
  }
  return (
    <>
      {[false, true].map((dark) => (
        <div key={String(dark)} className="space-y-2">
          <h2>{dark ? 'Oscuros' : 'Pastel'}</h2>
          <div className="grid grid-cols-2 gap-3">
            {themes.filter((t) => t[3] === dark).map(([id, name, colors]) => (
              <button key={id} aria-pressed={find(palette)[0] === id} className={`retro bg-slate-900 p-3 ${find(palette)[0] === id ? 'ring-4 ring-ink' : ''}`} onClick={() => choose(id)}>
                <span className="flex h-8 overflow-hidden rounded-full">{colors.map((c) => <i key={c} className="flex-1" style={{ background: c }} />)}</span>{name}
              </button>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}
