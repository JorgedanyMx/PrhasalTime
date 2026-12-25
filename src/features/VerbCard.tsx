import { useState } from 'react';
import { traps, type SeedVerb } from '../data/seed/verbs';
import { examples } from '../data/seed/examples';
import { extra } from '../data/seed/extra';
import { linked } from '../core/linguistics/units';
import { conjugate } from '../core/linguistics/conjugate';
import { useUi } from '../stores/ui';
import { useNotes } from '../stores/notes';
import { Dumbbell, Gauge, Snail, Star, Turtle, Volume2 } from './icons';
import { NoteBox } from './NoteBox';
import { IconButton } from './IconButton';

const speeds = [[Volume2, 1, 'Normal'], [Turtle, 0.75, 'Lento'], [Snail, 0.5, 'Muy lento']] as const;

export function VerbCard({ verb, say }: { verb: SeedVerb; say: (t: string, r: number) => void }) {
  const { lemma, es, formal, example, separable } = verb;
  const [open, setOpen] = useState(false);
  const note = useNotes((s) => s.map[lemma]);
  const save = useNotes((s) => s.save);
  const fav = note?.fav ?? false;
  const [v = '', ...rest] = lemma.split(' ');
  const parts = [['verbo', v, 'text-verb'], ...(separable ? [['objeto', 'it', 'text-object']] : []), ['partícula', rest.join(' '), 'text-particle']];
  const all = [[example, examples[lemma]?.first ?? ''] as const, ...(examples[lemma]?.more ?? [])];
  return (
    <article className="retro divide-y-2 divide-slate-600 bg-slate-800 px-4 *:py-3">
      <div>
        <div className="flex items-start gap-2">
          <h2 className="flex flex-1 flex-wrap items-center gap-3 text-3xl">
            {parts.map(([label, word, color]) => <span key={label} className={color}>{word}<small className="block text-xs">{label}</small></span>)}
            <button aria-label="Escuchar el verbo" className="-m-2 p-2" onClick={() => say(lemma, 0.75)}><span className="grid size-7 place-items-center rounded-full bg-slate-900"><Volume2 size={16} /></span></button>
          </h2>
          <button aria-label={fav ? 'Quitar de favoritos' : 'Añadir a favoritos'} aria-pressed={fav} className={`grid size-11 shrink-0 place-items-center rounded-full bg-slate-900 ${fav ? '' : 'opacity-40 grayscale'}`} onClick={() => void save({ lemma, text: note?.text ?? '', fav: !fav })}><Star size={24} /></button>
        </div>
        <p className="text-lg">{es}</p>
        <p className="font-sans text-sm">/{extra[lemma]?.ipa}/</p>
      </div>
      <div>{all.map(([en, tr]) => <p key={en} className="py-1">{en}<span className="block text-sm text-slate-400">{tr}</span></p>)}</div>
      <p className="text-sm">{separable ? 'Separable: el pronombre va en medio.' : 'No se separa.'} Equivalente formal: <b>{formal}</b>.</p>
      {traps[lemma] && <p className="text-sm text-particle">⚠️ {traps[lemma]}</p>}
      <p className="text-sm">{['Pasado', 'Participio', 'Gerundio'].map((name, i) => <span key={name} className="mr-3 inline-block">{name}: <b>{conjugate(v)[i]} {rest.join(' ')}</b></span>)}</p>
      {extra[lemma]?.meaning && <div><p><b>También:</b> {extra[lemma].meaning}</p><p>{extra[lemma].en}<span className="block text-sm text-slate-400">{extra[lemma].es}</span></p></div>}
      <NoteBox lemma={lemma} />
      <div className="space-y-3">
        <div className="flex justify-around">
          <IconButton icon={Gauge} label="Velocidad de audio" aria-expanded={open} onClick={() => setOpen(!open)} />
          <IconButton icon={Dumbbell} label="Practicar este verbo" onClick={() => useUi.getState().practice(linked([lemma]), lemma)} />
        </div>
        {open && (
          <div className="pop flex justify-around">
            {speeds.map(([Icon, rate, label]) => (
              <div key={rate} className="flex flex-col items-center">
                <IconButton icon={Icon} label={`${label}: escuchar ejemplo`} onClick={() => say(example, rate)} />
                <small>{rate}x</small>
              </div>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
