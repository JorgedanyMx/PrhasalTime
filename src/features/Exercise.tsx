import { useEffect, useState } from 'react';
import { Check, Turtle, Volume2 } from './icons';
import { IconButton } from './IconButton';
import { diff, grade } from '../core/linguistics/grade';
import { tts } from '../core/tts/speak';
import type { ExamQuestion } from '../types/schemas';

export const btn = 'min-h-12 rounded-full border-2 border-ink bg-cream px-5 font-bold text-ink';
export const field = 'retro w-full bg-white p-3 text-base text-black';
const colors = { ok: 'text-green-800', missing: 'bg-amber-200', extra: 'bg-red-200 line-through', wrong: 'bg-red-200' };

export function Exercise({ q, say, onResult, hideAnswer }: { q: ExamQuestion; say: (t: string, r: number) => void; onResult?: (ok: boolean) => void; hideAnswer?: boolean }) {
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
          <IconButton icon={Volume2} label="Escuchar" onClick={() => say(answer, 1)} />
          <IconButton icon={Turtle} label="Lento" onClick={() => say(answer, 0.75)} />
        </div>
      ) : <p className="text-lg">{q.promptEs}</p>}
      {q.keyword && <p>Usa sin cambiar: <b>{q.keyword}</b></p>}
      {order ? (
        <>
          <div aria-label="Tu oración" className="flex min-h-16 flex-wrap gap-2 rounded-lg border-2 border-dashed border-ink p-2">
            {picked.map((id) => <button key={id} disabled={!!result} className={btn} onClick={() => setPicked(picked.filter((x) => x !== id))}>{tiles.find((t) => t.id === id)?.w} {!result && '✕'}</button>)}
          </div>
          <div className="flex flex-wrap gap-2">{tiles.filter((t) => !picked.includes(t.id)).map((t) => <button key={t.id} disabled={!!result} className={btn} onClick={() => setPicked([...picked, t.id])}>{t.w}</button>)}</div>
          {!result && <IconButton icon={Check} label="Comprobar" className="!w-full" onClick={() => check(value)} />}
        </>
      ) : q.options ? (
        <div className="flex flex-wrap gap-2">{q.options.map((o) => <button key={o} data-option className={btn} onClick={() => check(o)}>{o}</button>)}</div>
      ) : (
        <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); check(text); }}>
          <input aria-label="Respuesta" className={field} value={text} onChange={(e) => setText(e.target.value)} autoCapitalize="off" autoCorrect="off" spellCheck={false} />
          {!result && <IconButton icon={Check} label="Comprobar" className="!w-full" />}
        </form>
      )}
      {result && (
        <div className={result.ok ? '' : '-mx-4 space-y-2 bg-red-700 p-4 text-white'}>
        <p role="status" className="motion-safe:animate-[pop_.2s_ease-out]">{result.ok ? '✅ Correcto.' : `❌ ${result.feedback ?? ''}${hideAnswer ? ' Inténtalo de nuevo.' : ` Respuesta: ${answer}.`}`} {!(hideAnswer && !result.ok) && q.explanationEs}</p>
      {dictation && !result.ok && !hideAnswer && <p className="rounded-lg bg-white p-2 text-black font-mono whitespace-pre-wrap">{diff(answer, text).map((m, i) => <span key={i} className={colors[m.type]}>{m.char}</span>)}</p>}
        </div>
      )}
    </div>
  );
}
