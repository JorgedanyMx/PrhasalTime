import { irregular as forms } from './conjugate';
import { verbs, type SeedVerb } from '../../data/seed/verbs';

const irregular: Record<string, string> = { gave: 'give', given: 'give', ran: 'run', broke: 'break', broken: 'break', brought: 'bring', came: 'come', got: 'get', gotten: 'get', went: 'go', gone: 'go', took: 'take', taken: 'take', found: 'find', held: 'hold' };

export const normalize = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z\s]/g, ' ').trim().replace(/\s+/g, ' ');

for (const [base, [past, participle]] of Object.entries(forms)) { irregular[past] ??= base; irregular[participle] ??= base; }

/** Posibles formas base de una palabra conjugada. */
function bases(w: string): string[] {
  const out = [w, irregular[w] ?? w, w.replace(/(s|es|d|ed)$/, ''), w.replace(/ie[sd]$/, 'y')];
  const stem = w.replace(/(ing|ed)$/, '');
  if (stem !== w) out.push(stem, `${stem}e`, stem.replace(/(.)\1$/, '$1'));
  return out;
}

function matches(words: string[], v: SeedVerb): boolean {
  const [base = '', first = '', ...rest] = v.lemma.split(' ');
  return words.some((w, i) => {
    if (!bases(w).includes(base)) return false;
    // Solo los separables admiten hasta 3 palabras de objeto antes de la partícula.
    const max = v.separable ? i + 4 : i + 1;
    for (let j = i + 1; j <= max; j++) {
      if (words[j] === first && rest.every((p, k) => words[j + 1 + k] === p)) return true;
    }
    return false;
  });
}

/** true si difieren en una sola letra (cambiada, sobrante o faltante). */
function near(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const skipA = a.length >= b.length ? 1 : 0, skipB = b.length >= a.length ? 1 : 0;
  return a.slice(i + skipA) === b.slice(i + skipB);
}

export function search(query: string): SeedVerb[] {
  const q = normalize(query);
  if (!q) return verbs;
  const byForm = verbs.filter((v) => matches(q.split(' '), v));
  if (byForm.length) return byForm.sort((a, b) => b.lemma.length - a.lemma.length);
  const byText = verbs.filter((v) => normalize(`${v.lemma} ${v.es} ${v.formal}`).includes(q));
  if (byText.length || q.length < 4) return byText;
  return verbs.filter((v) => [v.lemma, v.formal, ...normalize(v.es).split(' ')].some((t) => near(q, t)));
}
