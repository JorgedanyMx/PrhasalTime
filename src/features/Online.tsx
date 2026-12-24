import { useEffect, useRef, useState } from 'react';
import { lookup, type OnlineEntry } from '../core/lookup/online';
import { normalize } from '../core/linguistics/search';
import { saved } from '../core/storage/progress';

const btn = 'min-h-11 rounded-lg bg-slate-700 px-4';
type Say = (text: string, rate: number) => void;

export function Online({ query, online, say }: { query: string; online: boolean; say: Say }) {
  const [mine, setMine] = useState<OnlineEntry[]>([]);
  const [found, setFound] = useState<OnlineEntry>();
  const [message, setMessage] = useState('');
  const request = useRef<AbortController>(undefined);
  const q = normalize(query);
  const reload = () => saved.all().then(setMine).catch(() => setMessage('No se pudo leer lo guardado.'));
  useEffect(() => { void reload(); }, []);
  useEffect(() => { request.current?.abort(); setFound(undefined); setMessage(''); }, [q]);

  async function run() {
    request.current?.abort();
    const c = new AbortController();
    request.current = c;
    setMessage('Buscando…');
    try {
      const entry = await lookup(q, c.signal);
      if (!c.signal.aborted) { setFound(entry); setMessage(''); }
    } catch (e) {
      if (c.signal.aborted) return;
      setMessage(e instanceof Error && !['TypeError', 'TimeoutError', 'ZodError'].includes(e.name) ? e.message : 'No se pudo consultar. Revisa la conexión e inténtalo de nuevo.');
    }
  }
  const change = (p: Promise<unknown>) => p.then(reload).catch(() => setMessage('No se pudo guardar. Revisa el espacio libre.'));

  const card = (e: OnlineEntry, isSaved: boolean) => (
    <article key={e.lemma} className="space-y-2 rounded-xl border border-slate-700 p-4">
      <h2 className="text-lg font-bold">{e.lemma} <span className="text-sm font-normal text-slate-400">{e.ipa}</span></h2>
      <ol className="list-decimal space-y-1 pl-5">{e.senses.map((s, i) => <li key={i}>{s.definition}{s.example && <em className="block text-slate-400">{s.example}</em>}</li>)}</ol>
      {e.sentences.map((s) => <p key={s.id} className="text-sm">{s.en} <span className="text-slate-400">{s.es}</span> <a className="underline" href={`https://tatoeba.org/es/sentences/show/${s.id}`} target="_blank" rel="noreferrer">Tatoeba, CC BY 2.0 FR</a></p>)}
      <p className="text-xs text-slate-400">Fuente: <a className="underline" href={e.url} target="_blank" rel="noreferrer">Wiktionary</a> (CC BY-SA 4.0) vía <a className="underline" href="https://freedictionaryapi.com" target="_blank" rel="noreferrer">FreeDictionaryAPI.com</a></p>
      <div className="flex gap-2">
        <button className={btn} onClick={() => say(e.lemma, 0.75)}>Escuchar</button>
        {isSaved
          ? <button className={btn} onClick={() => change(saved.remove(e.lemma))}>Eliminar</button>
          : <button className={btn} onClick={() => change(saved.put([e]))}>Guardar en local</button>}
      </div>
    </article>
  );

  return (
    <section className="space-y-3">
      {q && <button className={btn} disabled={!online} onClick={run}>{online ? 'Buscar en línea' : 'Sin conexión para buscar en línea'}</button>}
      {message && <p role="status">{message}</p>}
      {found && !mine.some((m) => m.lemma === found.lemma) && card(found, false)}
      {mine.some((m) => m.lemma.includes(q)) && <h2 className="font-bold">Guardados</h2>}
      {mine.filter((m) => m.lemma.includes(q)).map((m) => card(m, true))}
    </section>
  );
}
