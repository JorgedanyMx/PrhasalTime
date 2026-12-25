import { useEffect, useState } from 'react';
import { Back, Check, Play, RotateCcw, Volume2 } from './icons';
import { baseQuestions as questions } from '../core/io/content';
import { verbs } from '../data/seed/verbs';
import { examples } from '../data/seed/examples';
import { custom, log, reviews, storage } from '../core/storage/progress';
import { rate, type Review } from '../core/fsrs/schedule';
import { bonus, levels, pick } from '../core/fsrs/lesson';
import { dayOf, streak, type LogEntry } from '../core/fsrs/stats';
import type { ExamQuestion } from '../types/schemas';
import { useSettings } from '../stores/settings';
import { useUi } from '../stores/ui';
import { linked, units } from '../core/linguistics/units';
import { myVerbs, packs, routes, type Route } from '../core/storage/progress';
import { Tile } from './Mosaic';
import { IconButton } from './IconButton';
import { Exercise, btn } from './Exercise';

const big = `${btn} font-toon flex min-h-14 w-full items-center justify-center gap-2 text-2xl`;
type Say = (text: string, rate: number) => void;

export function Practice({ say }: { say: Say }) {
  const { goal } = useSettings();
  const { detail, open, back } = useUi();
  const [history, setHistory] = useState<LogEntry[]>([]);
  const [cards, setCards] = useState<Record<string, Review>>({});
  const [all, setAll] = useState<ExamQuestion[]>(questions);
  const [error, setError] = useState('');
  const [mult, setMult] = useState(1);
  const [step, setStep] = useState<'level' | 'examples' | 'exam' | 'end'>('level');
  const [list, setList] = useState<ExamQuestion[]>([]);
  const [lesson, setLesson] = useState<typeof verbs>([]);
  const [i, setI] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<boolean>();
  const [earned, setEarned] = useState(0);
  const free = detail === 'libre';
  const fail = () => setError('No se pudo guardar o leer el progreso.');

  useEffect(() => {
    Promise.all([custom.all(), reviews.all(), log.all(), packs.all()]).then(([mine, saved, entries, installed]) => {
      // ante el mismo id gana lo propio, luego lo descargado y al final lo de fábrica
      const merged = [...mine, ...installed.flatMap((p) => p.questions), ...questions];
      setAll([...new Map(merged.reverse().map((q) => [q.id, q])).values()]); setCards(Object.fromEntries(saved.map((r) => [r.itemId, r]))); setHistory(entries);
    }).catch(fail);
  }, []);

  const { ids, verb } = useUi();
  const [paths, setPaths] = useState<Route[]>([]);
  useEffect(() => { Promise.all([routes.all(), myVerbs.all(), custom.all()]).then(([saved, words, mine]) => {
      // Las palabras con ejercicios que no estén en ninguna colección también se muestran.
      const loose = words.filter((w) => !saved.some((r) => r.lemmas.includes(w.lemma)))
        .map((w) => ({ id: w.lemma, name: w.lemma, lemmas: [w.lemma], ids: mine.filter((q) => q.linkedVerbIds.includes(w.lemma)).map((q) => q.id) }))
        .filter((r) => r.ids.length);
      setPaths([...saved, ...loose]);
    }).catch(() => setError('No se pudieron leer tus rutas.')); }, []);
  useEffect(() => {
    if (detail !== 'unidad') return;
    setList(pick(all.filter((q) => ids.includes(q.id) || q.linkedVerbIds.includes(verb)), () => undefined));
    setI(0); setResult(undefined); setEarned(0); setMult(1); setStep('exam');
  }, [detail, ids, verb, all]);
  const [asking, setAsking] = useState(false);
  const active = detail !== null && step !== 'end';
  // Atrás abre la confirmación; con ella abierta, la cierra.
  useEffect(() => {
    if (!active) return;
    useUi.setState({ overlay: () => setAsking(!asking) });
    return () => useUi.setState({ overlay: null });
  }, [active, asking]);
  const leave = () => { setAsking(false); useUi.setState({ overlay: null, detail: null }); };
  const today = history.filter((h) => h.day === dayOf()).length;
  const xp = history.reduce((n, h) => n + (h.xp ?? (h.ok ? 10 : 2)), 0);
  const due = (id: string) => cards[id] ? new Date(cards[id].card.due).getTime() : undefined;

  function start(mode: 'leccion' | 'libre') {
    setStep(mode === 'libre' ? 'exam' : 'level');
    setList(pick(all, due)); setI(0); setResult(undefined); setEarned(0); open(mode);
  }
  function choose(level: (typeof levels)[number]) {
    setMult(level.mult);
    setList(pick(all.filter((q) => level.types.includes(q.questionType)), due));
    const first = (history.length / 10 | 0) * 3;
    setLesson([0, 1, 2].map((k) => verbs[(first + k) % verbs.length]!));
    setStep('examples');
  }
  function answered(ok: boolean) {
    const q = list[i]!;
    setResult(ok);
    if (free) return;
    const points = Math.round((ok ? 10 : 2) * mult * bonus(today + 1, goal));
    const entry = { id: crypto.randomUUID(), day: dayOf(), exam: q.examFramework, ok, xp: points };
    const review = rate(q.id, cards[q.id], ok ? 3 : 1);
    setEarned((n) => n + points);
    setHistory((h) => [...h, entry]);
    setCards((c) => ({ ...c, [q.id]: review }));
    Promise.all([log.put([entry]), storage.record(q.id, ok), reviews.put([review])]).catch(fail);
  }
  function accept() {
    setResult(undefined);
    if (i + 1 < list.length) setI(i + 1); else setStep('end');
  }

  if (!detail) {
    const exams = [...new Set(history.map((h) => h.exam))];
    return (
      <section className="space-y-4">
        <p className="font-toon text-center text-xl">🔥 {streak(history.map((h) => h.day))} · {xp} XP · {today}/{goal} · x{bonus(today, goal)}</p>
        <button className={`${big} ring-4 ring-verb`} onClick={() => start('leccion')}><Play aria-hidden />Lección</button>
        <button className={big} onClick={() => start('libre')}><RotateCcw aria-hidden />Práctica libre</button>
        {exams.map((x) => {
          const h = history.filter((v) => v.exam === x), ok = h.filter((v) => v.ok).length;
          const pct = Math.round((100 * ok) / h.length);
          return (
            <div key={x} className="rounded-xl bg-slate-800 p-3">
              <p className="font-toon flex justify-between uppercase"><span>{x}</span><span>{pct}%</span></p>
              <div className="h-3 rounded-full bg-slate-700"><div className="h-3 rounded-full bg-gradient-to-r from-verb to-object" style={{ width: `${pct}%` }} /></div>
            </div>
          );
        })}
        <h2 className="text-xl">Mis Rutas</h2>
        {!paths.length && <p>Crea una palabra con ejercicios en Ajustes → Contenido adicional.</p>}
        {paths.map((r) => (
          <button key={r.id} className="retro block w-full bg-slate-900 p-3 text-left" onClick={() => useUi.getState().practice(r.ids)}>
            <b>{r.name}</b><small className="block">{r.lemmas.join(', ')} · {r.ids.length} ejercicios</small>
          </button>
        ))}
        <h2 className="text-xl">Ruta</h2>
        <ol className="space-y-3">
          {units.map(([name, verbs_], n) => {
            const qs = linked(verbs_), done = qs.filter((id) => cards[id]).length;
            return (
              <li key={name}>
                <button className="retro flex w-full items-center gap-3 bg-slate-800 p-3 text-left" onClick={() => useUi.getState().practice(qs)}>
                  <Tile n={n} />
                  <span className="flex-1"><b>{n + 1}. {name}</b><small className="block">{verbs_.join(', ')}</small><progress className="w-full" value={done} max={qs.length} /></span>
                </button>
              </li>
            );
          })}
        </ol>
        {error && <p role="alert">{error}</p>}
      </section>
    );
  }

  const q = list[i];
  return (
    <section className="flex min-h-[70dvh] flex-col justify-center gap-3">
      {step !== 'end' && <IconButton icon={Back} label="Salir del ejercicio" className="self-start" onClick={() => setAsking(true)} />}
      {(step === 'exam' || free) && step !== 'end' && list.length > 0 && (
        <div role="progressbar" aria-label="Avance" aria-valuemin={0} aria-valuemax={list.length} aria-valuenow={i + (result === undefined ? 0 : 1)} className="h-4 shrink-0 overflow-hidden rounded-full border-2 border-ink bg-slate-900">
          <div className="h-full origin-left bg-coral transition-transform duration-1000 ease-[cubic-bezier(0.8,0,0.9,0.4)] motion-reduce:transition-none" style={{ transform: `scaleX(${(i + (result === undefined ? 0 : 1)) / list.length})` }} />
        </div>
      )}
      {asking && (
        <div className="fixed inset-0 z-30 grid place-items-center bg-black/70 p-6">
          <div role="alertdialog" aria-label="Confirmar salida" className="retro pop w-full max-w-sm space-y-4 bg-slate-900 p-4">
            <p>¿Quieres salir? Lo que ya respondiste queda guardado.</p>
            <div className="grid grid-cols-2 gap-3">
              <button className={big} onClick={() => setAsking(false)}>Seguir aquí</button>
              <button className={big} onClick={leave}>Salir</button>
            </div>
          </div>
        </div>
      )}
      {step === 'level' && !free && levels.map((l) => <button key={l.name} className={big} onClick={() => choose(l)}>{l.name} · XP x{l.mult}</button>)}
      {step === 'examples' && !free && (
        <>
          {lesson.map((v) => (
            <article key={v.lemma} className="space-y-2 rounded-xl bg-slate-800 p-4">
              <h2 className="font-toon text-2xl text-verb">{v.lemma} <span className="text-base text-particle">{v.es}</span></h2>
              {[[v.example, examples[v.lemma]?.first ?? ''] as const, ...(examples[v.lemma]?.more ?? [])].map(([en, es]) => (
                <div key={en} className="flex items-center gap-2 border-t border-slate-700 pt-2">
                  <button aria-label={`Escuchar: ${en}`} className={btn} onClick={() => say(en, 1)}><Volume2 aria-hidden /></button>
                  <p>{en}<span className="block text-sm text-slate-400">{es}</span></p>
                </div>
              ))}
            </article>
          ))}
          <IconButton icon={Check} label="Ir al examen" className="mx-auto" onClick={() => setStep('exam')} />
        </>
      )}
      {(step === 'exam' || (free && step !== 'end')) && q && (
        <div className="space-y-3 rounded-xl bg-slate-800 p-4">
          <p className="font-toon">{i + 1}/{list.length}{free ? ' · sin XP' : ` · x${mult}`}</p>
          <Exercise key={`${i}-${attempt}`} q={q} say={say} onResult={answered} hideAnswer={free} />
          {result !== undefined && (free && !result
            ? <IconButton icon={RotateCcw} label="Reintentar" className="mx-auto" onClick={() => { setResult(undefined); setAttempt(attempt + 1); }} />
            : <button className={big} onClick={accept}>Continuar</button>)}
        </div>
      )}
      {step === 'exam' && !q && <p>Este verbo aún no tiene ejercicios. Crea uno en Crear.</p>}
      {step === 'end' && (
        <>
          <p className="font-toon text-center text-4xl text-particle">{free ? '¡Práctica completa!' : `+${earned} XP`}</p>
          <button className={big} onClick={() => back()}>Continuar</button>
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
