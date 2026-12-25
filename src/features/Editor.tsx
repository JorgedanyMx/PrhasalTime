import { useEffect, useState } from 'react';
import { grade } from '../core/linguistics/grade';
import { custom } from '../core/storage/progress';
import { ExamQuestion, QuestionType } from '../types/schemas';
import { Copy, Pencil, Save, Trash2 } from 'lucide-react';
import { verbs } from '../data/seed/verbs';
import { Picker } from './Picker';
import { IconButton } from './IconButton';
import { Exercise, field } from './Exercise';

const empty = { id: '', type: 'open-cloze', prompt: '', answers: '', options: '', keyword: '', why: '', verb: '' };
const split = (s: string) => s.split(';').map((x) => x.trim()).filter(Boolean);

export function Editor({ say }: { say: (t: string, r: number) => void }) {
  const [list, setList] = useState<ExamQuestion[]>([]);
  const [f, setF] = useState(empty);
  const [message, setMessage] = useState('');
  const reload = () => custom.all().then(setList).catch(() => setMessage('No se pudo leer.'));
  useEffect(() => { void reload(); }, []);
  const now = new Date().toISOString();
  const draft = ExamQuestion.safeParse({
    id: f.id || 'borrador', linkedVerbIds: f.verb ? [f.verb] : [], examFramework: 'custom', questionType: f.type, cefrLevel: 'B2', source: 'user_custom',
    promptEs: f.prompt, acceptedAnswers: split(f.answers), explanationEs: f.why, keyword: f.keyword || undefined,
    options: f.options ? split(f.options) : undefined, createdAt: list.find((q) => q.id === f.id)?.createdAt ?? now, updatedAt: now,
  });
  function save() {
    if (!draft.success) return setMessage('Completa enunciado, respuestas y explicación (y palabra clave en KWT).');
    const q = draft.data;
    if (!q.acceptedAnswers.every((a) => grade(q, a).ok) || (q.options && !q.options.some((o) => grade(q, o).ok)))
      return setMessage('Alguna respuesta no aprueba el calificador o no está entre las opciones.');
    custom.put([{ ...q, id: f.id || crypto.randomUUID() }]).then(() => { setF(empty); setMessage('Guardado.'); return reload(); }).catch(() => setMessage('No se pudo guardar.'));
  }
  const load = (q: ExamQuestion, id: string) => setF({ id, type: q.questionType, prompt: q.promptEs, answers: q.acceptedAnswers.join(';'), options: q.options?.join(';') ?? '', keyword: q.keyword ?? '', why: q.explanationEs, verb: q.linkedVerbIds[0] ?? '' });
  const input = (k: keyof typeof empty, label: string) => <input aria-label={label} placeholder={label} className={field} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />;
  return (
    <section className="space-y-2">
      <Picker label="Tipo" value={f.type} options={QuestionType.options.map((t): [string, string] => [t, t])} onChange={(type) => setF({ ...f, type })} />
      <Picker label="Verbo vinculado" value={f.verb} options={[['', 'Ninguno'], ...verbs.map((v): [string, string] => [v.lemma, v.lemma])]} onChange={(verb) => setF({ ...f, verb })} />
      {input('prompt', 'Enunciado')}{input('answers', 'Respuestas válidas (separadas por ;)')}{input('options', 'Opciones (opcional, ;)')}{input('keyword', 'Palabra clave (KWT)')}{input('why', 'Explicación')}
      <IconButton icon={Save} label="Guardar" onClick={save} />
      {message && <p role="status">{message}</p>}
      {draft.success && <div className="rounded-xl border border-slate-600 p-3"><p className="text-sm text-slate-400">Vista previa</p><Exercise key={JSON.stringify(f)} q={draft.data} say={say} /></div>}
      {list.map((q) => (
        <div key={q.id} className="rounded-lg bg-slate-800 p-3">
          <p>{q.promptEs}</p>
          <div className="mt-2 flex gap-2">
            <IconButton icon={Pencil} label="Editar" onClick={() => load(q, q.id)} />
            <IconButton icon={Copy} label="Duplicar" onClick={() => load(q, '')} />
            <IconButton icon={Trash2} label="Eliminar" onClick={() => custom.remove(q.id).then(reload).catch(() => setMessage('No se pudo eliminar.'))} />
          </div>
        </div>
      ))}
    </section>
  );
}
