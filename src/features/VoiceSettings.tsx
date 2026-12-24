import { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { useSettings } from '../stores/settings';
import { btn, field } from './Exercise';

export function VoiceSettings() {
  const { accent, voice, speed, retention, maxDays, update } = useSettings();
  const [voices, setVoices] = useState<{ index: number; name: string }[]>([]);
  const [missing, setMissing] = useState(false);
  const native = Capacitor.isNativePlatform();
  useEffect(() => {
    if (!native) return;
    TextToSpeech.getSupportedVoices().then((r) => setVoices(r.voices.map((v, index) => ({ ...v, index })).filter((v) => v.lang.replace('_', '-') === accent))).catch(() => setVoices([]));
    TextToSpeech.isLanguageSupported({ lang: accent }).then((r) => setMissing(!r.supported)).catch(() => setMissing(true));
  }, [accent, native]);
  const select = (label: string, value: number, options: [number, string][], set: (n: number) => void) => (
    <label className="block">{label}<select className={field} value={value} onChange={(e) => set(Number(e.target.value))}>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
  );
  return (
    <>
      {missing && <p role="alert" className="text-particle">Falta la voz en inglés en este teléfono.</p>}
      {native && select('Voz del teléfono', voice, [[-1, 'Predeterminada'], ...voices.map((v): [number, string] => [v.index, v.name])], (n) => update({ voice: n }))}
      {native && <button className={btn} onClick={() => void TextToSpeech.openInstall().catch(() => setMissing(true))}>Instalar voces</button>}
      {select('Velocidad general', speed, [[0.8, 'Más lenta'], [1, 'Normal'], [1.2, 'Más rápida']], (n) => update({ speed: n }))}
      {select('Retención deseada (FSRS)', retention, [[0.85, '85 %: menos repasos'], [0.9, '90 %: equilibrado'], [0.95, '95 %: más repasos']], (n) => update({ retention: n }))}
      {select('Intervalo máximo', maxDays, [[90, '90 días'], [365, '1 año'], [36500, 'Sin límite práctico']], (n) => update({ maxDays: n }))}
    </>
  );
}
