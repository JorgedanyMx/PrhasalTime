import { useEffect, useState } from 'react';
import { questions } from '../data/seed/questions';
import { custom, log, reviews, storage } from '../core/storage/progress';
import { grades, interval, rate, type Review } from '../core/fsrs/schedule';
import { dayOf, streak, type LogEntry } from '../core/fsrs/stats';
import type { ExamQuestion } from '../types/schemas';
import type { Grade } from 'ts-fsrs';
import { Exercise, btn, field } from './Exercise';

const readGoal = () => { try { return Number(localStorage.getItem('goal')) || 10; } catch { return 10; } };

export function Practice({ say }: { say: (text: string, rate: number) => void }) {
  const [all, setAll] = useState<ExamQuestion[]>([]);
  const [queue, setQueue] = useState<ExamQuestion[]>();
  const [cards, setCards] = useState<Record<string, Review>>({});
  const [history, setHistory] = useState<LogEntry[]>([]);
  const [result, setResult] = useState<boolean>();
  const [turn, setTurn] = useState(0);
  const [goal, setGoal] = useState(readGoal);
  const [help, setHelp] = useState(false);
  const [error, setError] = useState('');
  const fail = () => setError('No se pudo guardar o leer el progreso.');

  useEffect(() => {
    Promise.all([custom.all(), reviews.all(), log.all()]).then(([mine, saved, entries]) => {
      const list = [...mine, ...questions];
      const map = Object.fromEntries(saved.map((r) => [r.itemId, r]));
      const due = (q: ExamQuestion) => new Date(map[q.id]?.card.due ?? 0).getTime();
      setAll(list); setCards(map); setHistory(entries);
      setQueue(list.filter((q) => due(q) <= Date.now()).sort((a, b) => due(b) - due(a))); // repasos antes que nuevos
    }).catch(fail);
  }, []);

  const q = queue?.[0];
  function answered(ok: boolean) {
    if (!q) return;
    setResult(ok);
    (document.activeElement as HTMLElement | null)?.blur();
    const entry = { id: crypto.randomUUID(), day: dayOf(), exam: q.examFramework, ok };
    setHistory((h) => [...h, entry]);
    Promise.all([log.put([entry]), storage.record(q.id, ok)]).catch(fail);
  }
  function score(g: Grade) {
    if (!q || result === undefined) return;
    const review = rate(q.id, cards[q.id], g);
    setCards((c) => ({ ...c, [q.id]: review }));
    reviews.put([review]).catch(fail);
    setQueue((list) => list && [...list.slice(1), ...(g === 1 ? [q] : [])]);
    setResult(undefined); setTurn(turn + 1);
  }
  const start = (list: ExamQuestion[]) => { setQueue(list); setResult(undefined); setTurn(turn + 1); };

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || (e.target as HTMLElement).closest('input, textarea, select, [contenteditable]')) return;
      const n = Number(e.key);
      const click = (selector: string, i = 0) => document.querySelectorAll<HTMLButtonElement>(selector)[i]?.click();
      if (e.key === '?') setHelp((h) => !h);
      else if (e.key === 'Escape') setHelp(false);
      else if (n >= 1 && n <= 4) { if (result === undefined) click('[data-option]', n - 1); else score(n as Grade); }
      else if (e.key === 'Enter' && result !== undefined && !(e.target as HTMLElement).closest('button')) score(result ? 3 : 1);
      else if (e.key === 'r' || e.key === ' ') { e.preventDefault(); click('[data-play]'); }
      else if (e.key === 's') click('[data-slow]');
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const today = history.filter((h) => h.day === dayOf()).length;
  const xp = history.reduce((n, h) => n + (h.ok ? 10 : 2), 0);
  const exams = [...new Set(history.map((h) => h.exam))];
  const leeches = all.filter((x) => cards[x.id]?.isLeech);

  return (
    <section className="space-y-3 rounded-xl bg-slate-800 p-4">
      <p>🔥 Racha: {streak(history.map((h) => h.day))} · XP: {xp} · Hoy: {today}/{goal}</p>
      <progress className="w-full" value={Math.min(today, goal)} max={goal} />
      <select aria-label="Meta diaria" className={field} value={goal} onChange={(e) => { const v = Number(e.target.value); setGoal(v); try { localStorage.setItem('goal', String(v)); } catch { /* solo esta sesión */ } }}>
        {[10, 20, 30].map((g) => <option key={g} value={g}>Meta: {g} ejercicios</option>)}
      </select>
      {q ? (
        <>
          <p className="text-sm text-slate-400">Pendientes: {queue.length} · {q.examFramework}</p>
          <Exercise key={`${turn}-${q.id}`} q={q} say={say} onResult={answered} />
          {result !== undefined && <div className="grid grid-cols-2 gap-2">{grades.map(([g, label]) => <button key={g} className={`${btn} ${g === (result ? 3 : 1) ? 'ring-2 ring-sky-400' : ''}`} onClick={() => score(g)}>{g}. {label} ({interval(cards[q.id], g)})</button>)}</div>}
        </>
      ) : <p>{queue ? 'No hay repasos pendientes.' : 'Cargando…'}</p>}
      <div className="flex flex-wrap gap-2">
        <button className={btn} onClick={() => start(all)}>Práctica libre</button>
        {leeches.length > 0 && <button className={btn} onClick={() => start(leeches)}>Puntos débiles ({leeches.length})</button>}
        <button className={btn} onClick={() => setHelp(!help)}>Atajos (?)</button>
      </div>
      {help && <p className="text-sm">1–4: opción o calificación · Enter: siguiente · R o espacio: audio · S: audio lento · Ctrl+K: buscar · Esc: cerrar ayuda. Los de audio sirven en el dictado.</p>}
      {exams.map((x) => { const h = history.filter((v) => v.exam === x); return <p key={x} className="text-sm text-slate-400">{x}: {Math.round(100 * h.filter((v) => v.ok).length / h.length)}% de aciertos</p>; })}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
