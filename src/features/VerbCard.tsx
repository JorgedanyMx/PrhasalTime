import { Snail, Turtle, Volume2, Type } from 'lucide-react';
import { traps, type SeedVerb } from '../data/seed/verbs';
import { examples } from '../data/seed/examples';
import { IconButton } from './IconButton';

export function VerbCard({ verb, say }: { verb: SeedVerb; say: (t: string, r: number) => void }) {
  const { lemma, es, formal, example, separable } = verb;
  const [v = '', ...rest] = lemma.split(' ');
  const parts = [['verbo', v, 'text-verb'], ...(separable ? [['objeto', 'it', 'text-object']] : []), ['partícula', rest.join(' '), 'text-particle']];
  const all = [[example, examples[lemma]?.first ?? ''] as const, ...(examples[lemma]?.more ?? [])];
  return (
    <article className="retro divide-y-2 divide-slate-600 bg-slate-800 px-4 *:py-3">
      <div>
        <h2 className="flex gap-3 text-3xl">{parts.map(([label, word, color]) => <span key={label} className={color}>{word}<small className="block text-xs">{label}</small></span>)}</h2>
        <p className="text-lg">{es}</p>
      </div>
      <div>{all.map(([en, tr]) => <p key={en} className="py-1">{en}<span className="block text-sm text-slate-400">{tr}</span></p>)}</div>
      <p className="text-sm">{separable ? 'Separable: el pronombre va en medio.' : 'No se separa.'} Equivalente formal: <b>{formal}</b>.</p>
      <p className="text-sm text-particle">⚠️ {traps[lemma]}</p>
      <div className="flex justify-around">
        <IconButton icon={Volume2} label="Escuchar" onClick={() => say(example, 1)} />
        <IconButton icon={Turtle} label="Lento" onClick={() => say(example, 0.75)} />
        <IconButton icon={Snail} label="Muy lento" onClick={() => say(example, 0.5)} />
        <IconButton icon={Type} label="Solo verbo" onClick={() => say(lemma, 0.75)} />
      </div>
    </article>
  );
}
