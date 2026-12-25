import { useEffect, useState } from 'react';
import { App as Native } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { BookOpen, GraduationCap, Library, Search, Settings } from './features/icons';
import { tabs, useUi } from './stores/ui';
import { useSettings } from './stores/settings';
import { tts } from './core/tts/speak';
import { search } from './core/linguistics/search';
import { verbs } from './data/seed/verbs';
import { useOnline } from './hooks/useOnline';
import { Practice } from './features/Practice';
import { Online } from './features/Online';
import { Data } from './features/Data';
import { VoiceSettings } from './features/VoiceSettings';
import { configure } from './core/fsrs/schedule';
import { startAutoBackup } from './core/io/files';
import { Mosaic } from './features/Mosaic';
import { useNotes } from './stores/notes';
import { Content } from './features/Content';
import { loadContent, useContent } from './core/io/content';
import { Palettes } from './features/Palettes';
import { VerbCard } from './features/VerbCard';
import { ArrowLeft, Globe, Play, Volume2 } from './features/icons';
import { Picker } from './features/Picker';
import { IconButton } from './features/IconButton';
import { field } from './features/Exercise';

const icons = [GraduationCap, Search, Library, Settings];

export function App() {
  const { tab, detail, go, open } = useUi();
  const { accent, goal, setAccent, setGoal, voice, speed, retention, maxDays, onboarded, update, palette } = useSettings();
  useEffect(() => { document.documentElement.dataset.palette = palette; }, [palette]);
  configure(retention, maxDays);
  const [particle, setParticle] = useState('');
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('todos');
  const [section, setSection] = useState<'General' | 'Progreso' | 'Contenido adicional'>('General');
  const [typing, setTyping] = useState(false);
  const [audioError, setAudioError] = useState('');
  const online = useOnline();
  useContent((s) => s.revision); // vuelve a dibujar cuando cambian los verbos
  useEffect(() => { loadContent().catch(() => undefined); }, []);
  const noteMap = useNotes((s) => s.map);
  const say = (text: string, rate: number) => {
    setAudioError('');
    tts.speak(text, rate * speed, accent, voice).catch(() => setAudioError('No se pudo reproducir. Revisa que haya una voz en inglés instalada.'));
  };

  const [backupError, setBackupError] = useState(false);
  useEffect(() => startAutoBackup(() => setBackupError(true)), []);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const handles = [
      Native.addListener('backButton', () => { if (!useUi.getState().back()) void Native.minimizeApp(); }),
      Native.addListener('pause', () => void tts.stop()),
    ];
    return () => handles.forEach((h) => void h.then((x) => x.remove()));
  }, []);
  useEffect(() => { void useNotes.getState().load(); }, [tab]);
  useEffect(() => { void tts.stop(); setAudioError(''); window.scrollTo(0, 0); }, [tab, detail]);

  const shown = verbs.filter((v) => filter === 'todos' || (filter === 'favoritos' ? noteMap[v.lemma]?.fav : v.separable === (filter === 'separables'))).filter((v) => !particle || v.lemma.split(' ').includes(particle));
  const particles = [...new Set(verbs.flatMap((v) => v.lemma.split(' ').slice(1)))].sort();
  const selected = verbs.find((v) => v.lemma === detail);
  // Con el teclado abierto se oculta la barra para dejar libre el botón de acción.
  const onFocus = (e: React.FocusEvent) => setTyping(e.target.matches('textarea, input:not([type=file])'));

  return (
    <div onFocus={onFocus} onBlur={() => setTyping(false)}>
      <main className="mx-auto flex min-h-dvh max-w-xl flex-col gap-3 pt-4">
        <h1 className="flex items-center gap-2 px-5 text-2xl uppercase tracking-widest"><Globe size={28} />{tab}</h1>
        {tab === 'Aprender' && !detail && <div className="px-4"><Mosaic /></div>}
        <div className="panel flex-1 space-y-3 p-4 pt-6 pb-28">
        {backupError && <p role="alert" className="text-particle">No se pudo crear el respaldo automático. Guárdalo desde Ajustes.</p>}
        {audioError && <p role="alert" className="text-particle">{audioError}</p>}
        {tab === 'Aprender' && (onboarded ? <Practice say={say} /> : (
          <section className="space-y-3 rounded-xl bg-slate-800 p-4">
            <p>1. Tu meta diaria empieza en 10 ejercicios; puedes cambiarla en Ajustes.</p>
            <p>2. Escucha tu primer phrasal verb: <b>give up</b>, rendirse.</p>
            <IconButton icon={Volume2} label="Escuchar" onClick={() => say('Don’t give up now.', 0.75)} />
            <p>3. Tras responder, califica cuánto te costó: la app decidirá cuándo repasarlo.</p>
            <IconButton icon={Play} label="Empezar" onClick={() => update({ onboarded: true })} />
          </section>
        ))}
        {tab === 'Buscar' && (
          <>
            <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar" placeholder="🔍 Busca en inglés o español" className="retro pop min-h-14 w-full bg-white px-4 text-lg text-black" />
            {!online && <p className="text-sm text-slate-400">Sin conexión.</p>}
            {q.trim() ? (
              <>
                <div className="-mx-4 flex snap-x snap-mandatory items-start gap-3 overflow-x-auto px-4 pb-3">
              {search(q).map((v) => <div key={v.lemma} className="pop w-[88%] shrink-0 snap-center"><VerbCard verb={v} say={say} /></div>)}
            </div>
                <Online query={q} online={online} say={say} />
              </>
            ) : (
              <details className="retro bg-slate-900 p-3">
                <summary className="min-h-10 py-2 font-bold">Favoritos ({verbs.filter((v) => noteMap[v.lemma]?.fav).length})</summary>
                <div className="-mx-3 flex snap-x snap-mandatory items-start gap-3 overflow-x-auto px-3 py-2">
                  {verbs.filter((v) => noteMap[v.lemma]?.fav).map((v) => <div key={v.lemma} className="w-[92%] shrink-0 snap-center"><VerbCard verb={v} say={say} /></div>)}
                </div>
                {!verbs.some((v) => noteMap[v.lemma]?.fav) && <p className="text-sm">Marca la estrella de una tarjeta para verla aquí.</p>}
              </details>
            )}
          </>
        )}
        {tab === 'Biblioteca' && (selected ? (
          <>
            <IconButton icon={ArrowLeft} label="Volver" onClick={() => useUi.getState().back()} />
            <VerbCard verb={selected} say={say} />
          </>
        ) : (
          <>
            <Picker label="Filtro" value={filter} onChange={setFilter} options={[['todos', 'Todos'], ['separables', 'Separables'], ['otros', 'No separables'], ['favoritos', 'Favoritos']]} />
            <Picker label="Partícula" value={particle} onChange={setParticle} options={[['', 'Todas'], ...particles.map((x): [string, string] => [x, x])]} />
            <Online query="" online={online} say={say} />
            {shown.map((v) => <button key={v.lemma} className="block min-h-12 w-full rounded-xl bg-slate-800 p-3 text-left" onClick={() => open(v.lemma)}><b>{v.lemma}</b> <span className="text-slate-400">{v.es}</span></button>)}
          </>
        ))}
        {tab === 'Ajustes' && (
          <>
            <div className="grid grid-cols-3 gap-2">{(['General', 'Progreso', 'Contenido adicional'] as const).map((x) => <button key={x} aria-pressed={section === x} className={`retro min-h-12 text-xl ${section === x ? 'bg-ink text-cream' : 'bg-slate-800'}`} onClick={() => setSection(x)}>{x}</button>)}</div>
          </>
        )}
        {tab === 'Ajustes' && section === 'Progreso' && <Data />}
        {tab === 'Ajustes' && section === 'Contenido adicional' && <Content say={say} />}
        {tab === 'Ajustes' && section === 'General' && (
          <>
            <Palettes value={palette} onChange={(palette) => update({ palette })} />
            <Picker label="Acento" value={accent} onChange={(a) => { setAccent(a); update({ voice: -1 }); }} options={[['en-US', 'Inglés de Estados Unidos'], ['en-GB', 'Inglés británico']]} />
            <IconButton icon={Volume2} label="Probar voz" onClick={() => say('I look forward to hearing from you.', 1)} />
            <Picker label="Meta diaria" value={goal} onChange={setGoal} options={[10, 20, 30, 40, 50].map((g): [number, string] => [g, `${g} ejercicios`])} />
            <VoiceSettings />
          </>
        )}
        </div>
      </main>
      {!typing && (
        <nav className="fixed inset-x-0 bottom-0 flex bg-nav pb-[env(safe-area-inset-bottom)]">
          {tabs.map((t, i) => {
            const Icon = icons[i] ?? BookOpen;
            return (
              <button key={t} aria-current={tab === t ? 'page' : undefined} onClick={() => go(t)} className={`flex min-h-16 flex-1 flex-col items-center justify-center gap-1 text-xs ${tab === t ? 'bg-slate-900 font-bold text-ink rounded-t-2xl' : 'text-ink'}`}>
                <Icon size={22} aria-hidden />{t}
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}
