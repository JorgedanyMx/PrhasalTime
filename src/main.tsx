import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { traps } from './data/seed/verbs';
import { search } from './core/linguistics/search';
import { Practice } from './features/Practice';
import './index.css';

function say(text: string, rate: number) {
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US';
  u.rate = rate;
  speechSynthesis.speak(u);
}

function App() {
  const [q, setQ] = useState('');
  const [practice, setPractice] = useState(false);
  const list = search(q);
  const btn = 'min-h-11 rounded-lg bg-slate-700 px-4';
  return (
    <main className="mx-auto min-h-dvh max-w-xl space-y-3 p-4">
      <h1 className="text-2xl font-bold">PhrasalFlow</h1>
      <button className={btn} onClick={() => setPractice(!practice)}>{practice ? 'Ir al buscador' : 'Practicar'}</button>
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
          <p className="text-sm text-slate-400">{sep ? `Separable: el pronombre va en medio (${v} it ${p}).` : 'No se separa.'}</p>
          <p className="text-sm text-amber-300">⚠️ {traps[lemma]}</p>
          <div className="flex gap-2">
            <button className={btn} onClick={() => say(ex, 1)}>Escuchar</button>
            <button className={btn} onClick={() => say(ex, 0.75)}>Lento</button>
          </div>
        </article>
        );
      })}
      </>)}
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
