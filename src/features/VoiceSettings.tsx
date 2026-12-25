import { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { tts } from '../core/tts/speak';
import { useSettings } from '../stores/settings';
import { Download, Volume2 } from './icons';
import { Picker } from './Picker';

type Voice = { index: number; name: string; ready: boolean };

export function VoiceSettings() {
  const { accent, voice, speed, retention, maxDays, update } = useSettings();
  const [voices, setVoices] = useState<Voice[]>([]);
  const [message, setMessage] = useState('');
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const load = () => TextToSpeech.getSupportedVoices()
      .then((r) => setVoices(r.voices.map((v, index) => ({ index, lang: v.lang.replace('_', '-'), ready: v.localService })).filter((v) => v.lang === accent)
        .map((v, n) => ({ index: v.index, ready: v.ready, name: `Voz ${n + 1}` }))))
      .catch(() => setMessage('No se pudieron leer las voces del teléfono.'));
    void load();
    // Al volver de la pantalla de descarga se actualiza la lista.
    document.addEventListener('visibilitychange', load);
    return () => document.removeEventListener('visibilitychange', load);
  }, [accent]);
  const play = (index: number) => { setMessage(''); tts.speak('I look forward to hearing from you.', speed, accent, index).catch(() => setMessage('No se pudo reproducir esa voz.')); };
  const install = () => TextToSpeech.openInstall().catch(() => setMessage('Descarga las voces desde “Texto a voz” en los ajustes del teléfono.'));
  const select = (label: string, value: number, options: [number, string][], set: (n: number) => void) => <Picker label={label} value={value} options={options} onChange={set} />;
  return (
    <>
      <details className="retro bg-slate-900 p-3">
        <summary className="min-h-10 py-2 font-bold">Voces: {voices.find((v) => v.index === voice)?.name ?? 'Predeterminada'}</summary>
        <div className="space-y-2 py-2">
      {[{ index: -1, name: 'Predeterminada', ready: true }, ...voices].map((v) => (
        <div key={v.index} className={`flex gap-2 ${v.ready ? '' : 'opacity-50 grayscale'}`}>
          <button aria-pressed={voice === v.index} disabled={!v.ready} className={`retro min-h-14 flex-1 bg-slate-900 px-4 text-left ${voice === v.index ? 'ring-4 ring-ink' : ''}`} onClick={() => update({ voice: v.index })}>{v.name}</button>
          <button aria-label={v.ready ? `Escuchar ${v.name}` : `Descargar ${v.name}`} className="retro grid size-14 place-items-center bg-slate-900" onClick={() => (v.ready ? play(v.index) : void install())}>
            {v.ready ? <Volume2 /> : <Download />}
          </button>
        </div>
      ))}
        </div>
      </details>
      {message && <p role="alert">{message}</p>}
      {select('Velocidad general', speed, [[0.8, 'Más lenta'], [1, 'Normal'], [1.2, 'Más rápida']], (n) => update({ speed: n }))}
      {select('Retención deseada (FSRS)', retention, [[0.85, '85 %: menos repasos'], [0.9, '90 %: equilibrado'], [0.95, '95 %: más repasos']], (n) => update({ retention: n }))}
      {select('Intervalo máximo', maxDays, [[90, '90 días'], [365, '1 año'], [36500, 'Sin límite práctico']], (n) => update({ maxDays: n }))}
    </>
  );
}
