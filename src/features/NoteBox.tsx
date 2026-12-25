import { useEffect, useState } from 'react';
import { Save, Star } from 'lucide-react';
import { useNotes } from '../stores/notes';
import { IconButton } from './IconButton';
import { field } from './Exercise';

export function NoteBox({ lemma }: { lemma: string }) {
  const note = useNotes((s) => s.map[lemma]);
  const { save, failed } = useNotes();
  const [text, setText] = useState(note?.text ?? '');
  useEffect(() => setText(note?.text ?? ''), [note?.text]);
  const fav = note?.fav ?? false;
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <input aria-label={`Nota de ${lemma}`} placeholder="Mi nota o traducción" className={field} value={text} onChange={(e) => setText(e.target.value)} />
        <IconButton icon={Save} label="Guardar nota" onClick={() => void save({ lemma, fav, text })} />
        <IconButton icon={Star} label={fav ? 'Quitar de favoritos' : 'Añadir a favoritos'} aria-pressed={fav} className={fav ? '[&_svg]:fill-current' : ''} onClick={() => void save({ lemma, fav: !fav, text })} />
      </div>
      {failed && <p role="alert">No se pudo leer o guardar la nota.</p>}
    </div>
  );
}
