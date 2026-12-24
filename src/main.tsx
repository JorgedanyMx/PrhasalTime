import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { traps } from './data/seed/verbs';
import { search } from './core/linguistics/search';
import { Practice } from './features/Practice';
import { useOnline } from './hooks/useOnline';
import { tts, type Accent } from './core/tts/speak';
import { Online } from './features/Online';
import './index.css';

function App() {
  const [q, setQ] = useState('');
  const [practice, setPractice] = useState(false);
  const list = search(q);
  const [audioError, setAudioError] = useState('');
  const online = useOnline();
  const [accent, setAccent] = useState<Accent>(() => { try { return localStorage.getItem('accent') === 'en-GB' ? 'en-GB' : 'en-US'; } catch { return 'en-US'; } });
  const toggleAccent = () => {
    const next = accent === 'en-US' ? 'en-GB' : 'en-US';
    setAccent(next);
    try { localStorage.setItem('accent', next); } catch { /* sin almacenamiento: solo dura esta sesión */ }
  };
  const say = (text: string, rate: number) => {
    setAudioError('');
    tts.speak(text, rate, accent).catch(() => setAudioError('No se pudo reproducir. Revisa que el teléfono tenga una voz en inglés instalada.'));
  };
  const btn = 'min-h-11 rounded-lg bg-slate-700 px-4';
  return (
    <main className="mx-auto min-h-dvh max-w-xl space-y-3 p-4">
      <h1 className="text-2xl font-bold">PhrasalFlow</h1>
      {audioError && <p role="alert" className="text-amber-300">{audioError}</p>}
      <button className={btn} onClick={() => setPractice(!practice)}>{practice ? 'Ir al buscador' : 'Practicar'}</button>
      <div className="flex gap-2">
        <button className={btn} onClick={toggleAccent}>Acento: {accent === 'en-US' ? 'US' : 'UK'}</button>
        <button className={btn} onClick={() => void tts.stop()}>Detener audio</button>
      </div>
      {!online && <p className="text-sm text-slate-400">Sin conexión.</p>}
      {practice ? <Practice say={say} /> : (<>
      <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar" placeholder="Busca en inglés o español" className="w-full rounded-lg bg-slate-800 p-3 text-base" />
      {list.length === 0 && <p>No hay resultados en esta versión de prueba.</p>}
      {list.map(({ lemma, es, formal, example: ex, separable: sep }) => {
        const [v = '', ...rest] = lemma.split(' ');
        const p = rest.join(' ');
        return (
        <article key={lemma} className="space-y-2 rounded-xl bg-slate-800 p-4">
          <h2 className="text-lg font-bold"><span className="text-sky-400">{v}</span> <span className="text-amber-400">{p}</span></h2>
          <p>{es} · formal: {formal}</p>
          <p className="text-slate-300">{ex}</p>
          <p className="flex flex-wrap items-center gap-1 text-sm">
            {(sep ? [[v, 'bg-sky-700'], ['it', 'bg-emerald-700'], [p, 'bg-amber-700']] : [[v, 'bg-sky-700'], [p, 'bg-amber-700']]).map(([word, color]) => <span key={color} className={`rounded px-2 py-1 ${color}`}>{word}</span>)}
            <span className="text-slate-400">{sep ? 'Separable: el pronombre va en medio.' : 'No se separa.'}</span>
          </p>
          <p className="text-sm text-amber-300">⚠️ {traps[lemma]}</p>
          <div className="flex flex-wrap gap-2">
            <button className={btn} onClick={() => say(ex, 1)}>Escuchar</button>
            <button className={btn} onClick={() => say(ex, 0.75)}>Lento</button>
            <button className={btn} onClick={() => say(ex, 0.5)}>Muy lento</button>
            <button className={btn} onClick={() => say(lemma, 0.75)}>Solo verbo</button>
          </div>
        </article>
        );
      })}
      <Online query={q} online={online} say={say} />
      </>)}
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
