import { traps, type SeedVerb } from '../data/seed/verbs';
import { btn } from './Exercise';

export function VerbCard({ verb, say }: { verb: SeedVerb; say: (t: string, r: number) => void }) {
  const { lemma, es, formal, example, separable } = verb;
  const [v = '', ...rest] = lemma.split(' ');
  const parts = [['verbo', v, 'text-verb'], ...(separable ? [['objeto', 'it', 'text-object']] : []), ['partícula', rest.join(' '), 'text-particle']];
  return (
    <article className="space-y-2 rounded-xl bg-slate-800 p-4">
      <h2 className="flex gap-3 text-lg font-bold">{parts.map(([label, word, color]) => <span key={label} className={color}>{word}<small className="block text-xs font-normal">{label}</small></span>)}</h2>
      <p>{es}</p>
      <p className="text-slate-300">{example}</p>
      <div className="flex flex-wrap gap-2">
        <button className={btn} onClick={() => say(example, 1)}>Escuchar</button>
        <button className={btn} onClick={() => say(example, 0.75)}>Lento</button>
        <button className={btn} onClick={() => say(lemma, 0.75)}>Solo verbo</button>
      </div>
      <details><summary className="min-h-12 py-3">Cómo se usa</summary><p className="text-sm">{separable ? 'Separable: el pronombre va en medio.' : 'No se separa.'} Equivalente formal: {formal}.</p></details>
      <details><summary className="min-h-12 py-3">Para hispanohablantes</summary><p className="text-sm text-particle">⚠️ {traps[lemma]}</p></details>
      <details><summary className="min-h-12 py-3">Más audio</summary><button className={btn} onClick={() => say(example, 0.5)}>Muy lento</button></details>
    </article>
  );
}
