import { useEffect, useState } from 'react';
import { diff, grade } from '../core/linguistics/grade';
import { tts } from '../core/tts/speak';
import type { ExamQuestion } from '../types/schemas';

export const btn = 'min-h-11 rounded-lg bg-slate-700 px-4';
export const field = 'w-full rounded-lg bg-slate-900 p-3 text-base';
const colors = { ok: 'text-green-400', missing: 'bg-amber-700', extra: 'bg-red-700 line-through', wrong: 'bg-red-700' };

export function Exercise({ q, say, onResult }: { q: ExamQuestion; say: (t: string, r: number) => void; onResult?: (ok: boolean) => void }) {
  const [text, setText] = useState('');
  const [picked, setPicked] = useState<number[]>([]);
  const [result, setResult] = useState<ReturnType<typeof grade>>();
  useEffect(() => () => void tts.stop(), []);
  const answer = q.acceptedAnswers[0] ?? '';
  const dictation = q.questionType === 'dictation', order = q.questionType === 'word-order';
  const tiles = answer.split(' ').map((w, id) => ({ w, id })).sort((a, b) => a.w.toLowerCase().localeCompare(b.w.toLowerCase()));
  const value = order ? picked.map((id) => tiles.find((t) => t.id === id)?.w).join(' ') : text;
  function check(v: string) {
    if (result || !v.trim()) return;
    const r = grade(q, v);
    setText(v); setResult(r); onResult?.(r.ok);
  }
  return (
    <div className="space-y-3">
      {dictation ? (
        <div className="flex gap-2">
          <button className={btn} data-play onClick={() => say(answer, 1)}>Escuchar</button>
          <button className={btn} data-slow onClick={() => say(answer, 0.75)}>Lento</button>
        </div>
      ) : <p className="text-lg">{q.promptEs}</p>}
      {q.keyword && <p>Usa sin cambiar: <b>{q.keyword}</b></p>}
      {order ? (
        <>
          <p className="min-h-11 rounded-lg bg-slate-900 p-3">{value}</p>
          <div className="flex flex-wrap gap-2">{tiles.map((t) => <button key={t.id} className={`${btn} ${picked.includes(t.id) ? 'opacity-30' : ''}`} onClick={() => setPicked(picked.includes(t.id) ? picked.filter((x) => x !== t.id) : [...picked, t.id])}>{t.w}</button>)}</div>
          <button className={btn} onClick={() => check(value)}>Comprobar</button>
        </>
      ) : q.options ? (
        <div className="flex flex-wrap gap-2">{q.options.map((o) => <button key={o} data-option className={btn} onClick={() => check(o)}>{o}</button>)}</div>
      ) : (
        <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); check(text); }}>
          <input aria-label="Respuesta" className={field} value={text} onChange={(e) => setText(e.target.value)} autoCapitalize="off" autoCorrect="off" spellCheck={false} />
          <button className={btn}>Comprobar</button>
        </form>
      )}
      {result && <p role="status" className="motion-safe:animate-[pop_.2s_ease-out]">{result.ok ? '✅ Correcto.' : `❌ ${result.feedback ?? ''} Respuesta: ${answer}.`} {q.explanationEs}</p>}
      {result && dictation && !result.ok && <p className="font-mono whitespace-pre-wrap">{diff(answer, text).map((m, i) => <span key={i} className={colors[m.type]}>{m.char}</span>)}</p>}
    </div>
  );
}
