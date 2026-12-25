import { useEffect, useRef, useState } from 'react';
import { custom, myVerbs, routes, type Route } from '../core/storage/progress';
import { setMine, type ContentVerb } from '../core/io/content';
import { grade } from '../core/linguistics/grade';
import { verbs } from '../data/seed/verbs';
import { ExamQuestion } from '../types/schemas';
import { useUi } from '../stores/ui';
import { ArrowLeft, Check, PlusCircle, Save, X } from './icons';
import { IconButton } from './IconButton';
import { Picker } from './Picker';
import { field } from './Exercise';

const steps = ['verbo', 'significado', 'ejemplos', 'revisar', 'ejercicios', 'ruta'] as const;
type Step = (typeof steps)[number];
const big = 'retro flex min-h-14 w-full items-center justify-center gap-2 bg-slate-900';
const blank = { type: 'open-cloze', prompt: '', answer: '', options: ['', '', ''], why: '' };
type Draft = typeof blank;

function toQuestion(d: Draft, lemma: string): ExamQuestion | undefined {
  const now = new Date().toISOString();
  const sentence = d.answer.replace(/[.,;?!]/g, '').trim();
  const mcq = d.type === 'mcq-cloze';
  const r = ExamQuestion.safeParse({ id: crypto.randomUUID(), linkedVerbIds: [lemma], examFramework: 'custom', questionType: d.type, cefrLevel: 'B2', source: 'user_custom',
    promptEs: d.type === 'dictation' ? 'Dictado' : d.type === 'word-order' ? `Ordena: ${d.prompt}` : d.prompt, acceptedAnswers: [sentence],
    options: mcq ? [sentence, ...d.options.map((o) => o.trim()).filter(Boolean)] : undefined, explanationEs: d.why || lemma, createdAt: now, updatedAt: now });
  if (!r.success || (d.type !== 'dictation' && !d.prompt.trim()) || (mcq && (r.data.options?.length ?? 0) < 2) || !grade(r.data, sentence).ok) return undefined;
  if (mcq) r.data.options?.sort(() => Math.random() - 0.5);
  return r.data;
}

export function Creator({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState<Step>('verbo');
  const [v, setV] = useState({ base: '', particle: '', separable: 'no', es: '', formal: '', ipa: '', trap: '' });
  const [ex, setEx] = useState([['', ''], ['', ''], ['', '']]);
  const [drafts, setDrafts] = useState<Draft[]>([blank]);
  const [list, setList] = useState<Route[]>([]);
  const [route, setRoute] = useState('');
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const lemma = `${v.base} ${v.particle}`.trim().toLowerCase().replace(/\s+/g, ' ');
  const n = steps.indexOf(step);
  const go = (s: Step) => { setMessage(''); setStep(s); };
  const previous = () => (n === 0 ? onClose() : go(steps[n - 1]!));
  // El botón Atrás de Android retrocede un paso.
  // Se registra una sola vez: hacerlo en cada dibujo provocaba un bucle que vaciaba la pantalla.
  const latest = useRef(previous);
  latest.current = previous;
  useEffect(() => { useUi.setState({ overlay: () => latest.current() }); return () => useUi.setState({ overlay: null }); }, []);
  useEffect(() => { routes.all().then(setList).catch(() => setMessage('No se pudieron leer tus rutas.')); }, []);

  const input = (label: string, value: string, set: (s: string) => void) => (
    <label className="block text-sm font-bold">{label}<input className={field} value={value} autoCapitalize="off" onChange={(e) => set(e.target.value)} /></label>
  );
  const key = (k: keyof typeof v, label: string) => input(label, v[k], (s) => setV({ ...v, [k]: s }));
  const edit = (i: number, part: Partial<Draft>) => setDrafts(drafts.map((d, j) => (j === i ? { ...d, ...part } : d)));
  const filled = ex.filter(([en, es]) => en?.trim() && es?.trim());

  function next() {
    if (step === 'verbo') {
      if (!v.base.trim() || !v.particle.trim()) return setMessage('Escribe el verbo y la partícula.');
      if (verbs.some((x) => x.lemma === lemma)) return setMessage(`“${lemma}” ya existe.`);
    }
    if (step === 'significado' && (!v.es.trim() || !v.formal.trim())) return setMessage('Completa el significado y el equivalente formal.');
    if (step === 'ejemplos' && !filled.length) return setMessage('Añade al menos un ejemplo con su traducción.');
    go(steps[n + 1]!);
  }
  async function saveVerb() {
    const [first, ...more] = filled as [string, string][];
    const item: ContentVerb = { lemma, es: v.es, formal: v.formal, separable: v.separable === 'si', ipa: v.ipa, trap: v.trap, example: first![0], exampleEs: first![1], examples: more };
    await myVerbs.put([item]);
    setMine(await myVerbs.all());
  }
  async function finish() {
    const made = drafts.filter((d) => d.prompt || d.answer).map((d) => toQuestion(d, lemma));
    if (made.some((q) => !q)) return setMessage('Hay un ejercicio incompleto. Revisa enunciado, respuesta y opciones.');
    const questions = made as ExamQuestion[];
    const old = list.find((r) => (route ? r.id === route : r.name === 'Mis palabras'));
    if (!old && route === 'nueva' && !name.trim()) return setMessage('Ponle nombre a la colección.');
    await custom.put(questions);
    await routes.put([{ id: old?.id ?? crypto.randomUUID(), name: old?.name ?? (route ? name.trim() : 'Mis palabras'), lemmas: [...new Set([...(old?.lemmas ?? []), lemma])], ids: [...(old?.ids ?? []), ...questions.map((q) => q.id)] }]);
    onClose();
  }
  const fail = () => setMessage('No se pudo guardar. Inténtalo de nuevo.');

  return (
    <div role="dialog" aria-label="Crear phrasal verb" className="fixed inset-0 z-20 overflow-y-auto bg-slate-800 p-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-[calc(2rem+env(safe-area-inset-bottom))]">
      <div className="mx-auto flex max-w-xl flex-col gap-3">
        <div className="flex items-center justify-between">
          <IconButton icon={ArrowLeft} label="Atrás" onClick={previous} />
          <b>Paso {n + 1} de {steps.length}</b>
          <IconButton icon={X} label="Cerrar sin terminar" onClick={onClose} />
        </div>
        <progress className="w-full" value={n + 1} max={steps.length} />
        {step === 'verbo' && (<>
          <h2 className="text-2xl">¿Qué phrasal verb?</h2>
          <p>Se compone de un verbo y una o dos partículas. Ejemplo: put + off.</p>
          {key('base', 'Verbo base')}{key('particle', 'Partícula(s)')}
          <Picker label="¿Se puede separar?" value={v.separable} options={[['no', 'No: look after him'], ['si', 'Sí: put it off']]} onChange={(separable) => setV({ ...v, separable })} />
        </>)}
        {step === 'significado' && (<>
          <h2 className="text-2xl">{lemma}: ¿qué significa?</h2>
          {key('es', 'Significado en español')}{key('formal', 'Equivalente formal en inglés')}{key('ipa', 'Pronunciación IPA (opcional)')}{key('trap', 'Error típico a evitar (opcional)')}
        </>)}
        {step === 'ejemplos' && (<>
          <h2 className="text-2xl">Ejemplos</h2>
          {ex.map(([en = '', es = ''], i) => (
            <div key={i} className="space-y-1 border-t-2 border-slate-600 pt-2">
              {input(`Ejemplo ${i + 1} en inglés`, en, (s) => setEx(ex.map((p, j) => (j === i ? [s, es] : p))))}
              {input('Traducción', es, (s) => setEx(ex.map((p, j) => (j === i ? [en, s] : p))))}
            </div>
          ))}
          <button className={big} onClick={() => setEx([...ex, ['', '']])}><PlusCircle />Otro ejemplo</button>
        </>)}
        {step === 'revisar' && (<>
          <h2 className="text-2xl">{lemma}</h2>
          <p>{v.es} · formal: {v.formal} · {v.separable === 'si' ? 'separable' : 'no se separa'}</p>
          {filled.map(([en, es]) => <p key={en}>{en}<span className="block text-sm">{es}</span></p>)}
          <button className={big} onClick={() => saveVerb().then(() => go('ejercicios')).catch(fail)}><PlusCircle />Agregar ejercicios</button>
          <button className={big} onClick={() => saveVerb().then(onClose).catch(fail)}><Check />Guardar sin ejercicios</button>
        </>)}
        {step === 'ejercicios' && (<>
          <p className="retro bg-slate-900 p-3">Se recomiendan 6 ejercicios por verbo. Llevas {drafts.length}.</p>
          {drafts.map((d, i) => (
            <div key={i} className="space-y-2 rounded-xl border-2 border-ink bg-slate-900 p-3">
              <Picker label={`Ejercicio ${i + 1}`} value={d.type} onChange={(type) => edit(i, { type })} options={[['open-cloze', 'Completar el hueco'], ['mcq-cloze', 'Opción múltiple'], ['word-order', 'Ordenar palabras'], ['dictation', 'Dictado']]} />
              {d.type !== 'dictation' && input(d.type === 'word-order' ? 'Traducción al español' : 'Oración con ___', d.prompt, (prompt) => edit(i, { prompt }))}
              {input(d.type === 'word-order' || d.type === 'dictation' ? 'Oración en inglés' : 'Respuesta correcta', d.answer, (answer) => edit(i, { answer }))}
              {d.type === 'mcq-cloze' && d.options.map((o, k) => <div key={k}>{input(`Opción incorrecta ${k + 1}`, o, (s) => edit(i, { options: d.options.map((x, j) => (j === k ? s : x)) }))}</div>)}
              {input('Explicación (opcional)', d.why, (why) => edit(i, { why }))}
              {drafts.length > 1 && <IconButton icon={X} label="Quitar ejercicio" onClick={() => setDrafts(drafts.filter((_, j) => j !== i))} />}
            </div>
          ))}
          <div className="grid grid-cols-2 gap-3">
            <button className={big} onClick={next}><Save />Guardar</button>
            <button className={big} onClick={() => setDrafts([...drafts, blank])}><PlusCircle />Agregar más</button>
          </div>
        </>)}
        {step === 'ruta' && (<>
          <h2 className="text-2xl">¿En qué ruta la guardas?</h2>
          <Picker label="Colección" value={route} onChange={setRoute} options={[['', 'Mis palabras'], ['nueva', 'Nueva colección'], ...list.map((r): [string, string] => [r.id, r.name])]} />
          {route === 'nueva' && input('Nombre de la colección', name, setName)}
          <button className={big} onClick={() => finish().catch(fail)}><Check />Terminar</button>
        </>)}
        {['verbo', 'significado', 'ejemplos'].includes(step) && <button className={big} onClick={next}><Check />Siguiente</button>}
        {message && <p role="alert" className="retro bg-slate-900 p-3">{message}</p>}
      </div>
    </div>
  );
}
