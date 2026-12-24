import { useEffect, useState } from 'react';
import { questions } from '../data/seed/questions';
import { normalize } from '../core/linguistics/search';
import { storage } from '../core/storage/progress';

export function Practice({ say }: { say: (text: string, rate: number) => void }) {
  const [i, setI] = useState(0);
  const [text, setText] = useState('');
  const [result, setResult] = useState<boolean>();
  const [hits, setHits] = useState(0);
  const [error, setError] = useState('');
  const fail = () => setError('No se pudo guardar o leer el progreso.');
  useEffect(() => { storage.all().then((all) => setHits(all.reduce((n, p) => n + p.correct, 0))).catch(fail); }, []);

  const q = questions[i]!;
  const dictation = q.questionType === 'dictation';
  const btn = 'min-h-11 rounded-lg bg-slate-700 px-4';
  function check(answer: string) {
    if (result !== undefined || !answer.trim()) return;
    const ok = q.acceptedAnswers.some((a) => normalize(a) === normalize(answer));
    setResult(ok);
    if (ok) setHits((n) => n + 1);
    storage.record(q.id, ok).catch(fail);
  }
  function next() { setI((i + 1) % questions.length); setText(''); setResult(undefined); }

  return (
    <section className="space-y-3 rounded-xl bg-slate-800 p-4">
      <p className="text-sm text-slate-400">{i + 1}/{questions.length} · {q.examFramework} · Aciertos guardados: {hits}</p>
      {dictation ? (
        <div className="flex gap-2">
          <button className={btn} onClick={() => say(q.acceptedAnswers[0]!, 1)}>Escuchar</button>
          <button className={btn} onClick={() => say(q.acceptedAnswers[0]!, 0.75)}>Lento</button>
        </div>
      ) : <p className="text-lg">{q.promptEs}</p>}
      {q.questionType === 'word-order' && <p>Escribe la oración en el orden correcto.</p>}
      {q.keyword && <p>Usa sin cambiar: <b>{q.keyword}</b></p>}
      {q.options ? (
        <div className="flex flex-wrap gap-2">{q.options.map((o) => <button key={o} className={btn} onClick={() => check(o)}>{o}</button>)}</div>
      ) : (
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); check(text); }}>
          <input aria-label="Respuesta" value={text} onChange={(e) => setText(e.target.value)} autoCapitalize="off" autoCorrect="off" spellCheck={false} className="min-w-0 flex-1 rounded-lg bg-slate-900 p-3 text-base" />
          <button className={btn}>Comprobar</button>
        </form>
      )}
      {result !== undefined && <p role="status">{result ? '✅ Correcto.' : `❌ Respuesta: ${q.acceptedAnswers[0]}.`} {q.explanationEs}</p>}
      {error && <p role="alert">{error}</p>}
      <button className={btn} onClick={next}>Siguiente</button>
    </section>
  );
}
