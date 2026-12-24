import { useEffect, useState } from 'react';
import { App as Native } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { BookOpen, GraduationCap, Library, PlusCircle, Search, Settings } from 'lucide-react';
import { tabs, useUi } from './stores/ui';
import { useSettings } from './stores/settings';
import { tts } from './core/tts/speak';
import { search } from './core/linguistics/search';
import { verbs } from './data/seed/verbs';
import { useOnline } from './hooks/useOnline';
import { Practice } from './features/Practice';
import { Online } from './features/Online';
import { Editor } from './features/Editor';
import { Data } from './features/Data';
import { VoiceSettings } from './features/VoiceSettings';
import { configure } from './core/fsrs/schedule';
import { VerbCard } from './features/VerbCard';
import { btn, field } from './features/Exercise';

const icons = [GraduationCap, Search, Library, PlusCircle, Settings];

export function App() {
  const { tab, detail, go, open } = useUi();
  const { accent, goal, setAccent, setGoal, voice, speed, retention, maxDays, onboarded, update } = useSettings();
  configure(retention, maxDays);
  const [particle, setParticle] = useState('');
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('todos');
  const [typing, setTyping] = useState(false);
  const [audioError, setAudioError] = useState('');
  const online = useOnline();
  const say = (text: string, rate: number) => {
    setAudioError('');
    tts.speak(text, rate * speed, accent, voice).catch(() => setAudioError('No se pudo reproducir. Revisa que haya una voz en inglés instalada.'));
  };

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const handles = [
      Native.addListener('backButton', () => { if (!useUi.getState().back()) void Native.minimizeApp(); }),
      Native.addListener('pause', () => void tts.stop()),
    ];
    return () => handles.forEach((h) => void h.then((x) => x.remove()));
  }, []);
  useEffect(() => { void tts.stop(); setAudioError(''); window.scrollTo(0, 0); }, [tab, detail]);

  const shown = verbs.filter((v) => filter === 'todos' || v.separable === (filter === 'separables')).filter((v) => !particle || v.lemma.split(' ').includes(particle));
  const particles = [...new Set(verbs.flatMap((v) => v.lemma.split(' ').slice(1)))].sort();
  const selected = verbs.find((v) => v.lemma === detail);
  // Con el teclado abierto se oculta la barra para dejar libre el botón de acción.
  const onFocus = (e: React.FocusEvent) => setTyping(e.target.matches('textarea, input:not([type=file])'));

  return (
    <div onFocus={onFocus} onBlur={() => setTyping(false)}>
      <main className="mx-auto min-h-dvh max-w-xl space-y-3 p-4 pb-28">
        <h1 className="text-2xl font-bold">{tab}</h1>
        {audioError && <p role="alert" className="text-particle">{audioError}</p>}
        {tab === 'Aprender' && (onboarded ? <Practice say={say} /> : (
          <section className="space-y-3 rounded-xl bg-slate-800 p-4">
            <p>1. Elige una meta ligera.</p>
            <select aria-label="Meta inicial" className={field} value={goal} onChange={(e) => setGoal(Number(e.target.value))}>{[10, 20, 30].map((g) => <option key={g} value={g}>{g} ejercicios al día</option>)}</select>
            <p>2. Escucha tu primer phrasal verb: <b>give up</b>, rendirse.</p>
            <button className={btn} onClick={() => say('Don’t give up now.', 0.75)}>Escuchar</button>
            <p>3. Tras responder, califica cuánto te costó: la app decidirá cuándo repasarlo.</p>
            <button className={`${btn} ring-2 ring-verb`} onClick={() => update({ onboarded: true })}>Empezar</button>
          </section>
        ))}
        {tab === 'Buscar' && (
          <>
            <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar" placeholder="Busca en inglés o español" className={field} />
            {!online && <p className="text-sm text-slate-400">Sin conexión.</p>}
            {search(q).map((v) => <VerbCard key={v.lemma} verb={v} say={say} />)}
            <Online query={q} online={online} say={say} />
          </>
        )}
        {tab === 'Biblioteca' && (selected ? (
          <>
            <button className={btn} onClick={() => useUi.getState().back()}>← Volver</button>
            <VerbCard verb={selected} say={say} />
          </>
        ) : (
          <>
            <select aria-label="Filtro" className={field} value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="todos">Todos</option><option value="separables">Separables</option><option value="otros">No separables</option>
            </select>
            <select aria-label="Partícula" className={field} value={particle} onChange={(e) => setParticle(e.target.value)}><option value="">Todas las partículas</option>{particles.map((x) => <option key={x}>{x}</option>)}</select>
            <Online query="" online={online} say={say} />
            {shown.map((v) => <button key={v.lemma} className="block min-h-12 w-full rounded-xl bg-slate-800 p-3 text-left" onClick={() => open(v.lemma)}><b>{v.lemma}</b> <span className="text-slate-400">{v.es}</span></button>)}
          </>
        ))}
        {tab === 'Crear' && <Editor say={say} />}
        {tab === 'Ajustes' && (
          <>
            <label className="block">Voz<select className={field} value={accent} onChange={(e) => { setAccent(e.target.value === 'en-GB' ? 'en-GB' : 'en-US'); update({ voice: -1 }); }}><option value="en-US">Inglés de Estados Unidos</option><option value="en-GB">Inglés británico</option></select></label>
            <button className={btn} onClick={() => say('I look forward to hearing from you.', 1)}>Probar voz</button>
            <label className="block">Meta diaria<select className={field} value={goal} onChange={(e) => setGoal(Number(e.target.value))}>{[10, 20, 30].map((g) => <option key={g} value={g}>{g} ejercicios</option>)}</select></label>
            <VoiceSettings />
            <h2 className="pt-4 font-bold">Respaldo</h2>
            <Data />
          </>
        )}
      </main>
      {!typing && (
        <nav className="fixed inset-x-0 bottom-0 flex border-t border-slate-700 bg-slate-800 pb-[env(safe-area-inset-bottom)]">
          {tabs.map((t, i) => {
            const Icon = icons[i] ?? BookOpen;
            return (
              <button key={t} aria-current={tab === t ? 'page' : undefined} onClick={() => go(t)} className={`flex min-h-16 flex-1 flex-col items-center justify-center gap-1 text-xs ${tab === t ? 'font-bold text-verb' : 'text-slate-400'}`}>
                <Icon size={22} aria-hidden />{t}
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}
