import { ExamQuestion } from '../../types/schemas';

const cols = ['id', 'questionType', 'examFramework', 'cefrLevel', 'promptEs', 'acceptedAnswers', 'options', 'keyword', 'explanationEs'] as const;

export function toCsv(list: ExamQuestion[]): string {
  const cell = (v: unknown) => `"${(Array.isArray(v) ? v.join(';') : String(v ?? '')).replace(/"/g, '""')}"`;
  return [cols.join(','), ...list.map((q) => cols.map((c) => cell(q[c])).join(','))].join('\r\n');
}

export function parseCsv(text: string): string[][] {
  const rows: string[][] = [[]];
  let cell = '', quoted = false;
  const s = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').trimEnd();
  for (let i = 0; i < s.length; i++) {
    const c = s[i]!;
    if (quoted) {
      if (c !== '"') cell += c;
      else if (s[i + 1] === '"') { cell += '"'; i++; }
      else quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === ',' || c === '\n') { rows[rows.length - 1]!.push(cell); cell = ''; if (c === '\n') rows.push([]); }
    else cell += c;
  }
  rows[rows.length - 1]!.push(cell);
  return rows;
}

/** Valida sin escribir nada: devuelve los reactivos válidos y los errores por fila. */
export function validate(items: unknown[]) {
  const valid: ExamQuestion[] = [], errors: string[] = [];
  items.forEach((item, i) => {
    const r = ExamQuestion.safeParse(item);
    if (r.success) valid.push(r.data);
    else errors.push(`Fila ${i + 1}: revisa ${[...new Set(r.error.issues.map((x) => x.path.join('.') || 'formato'))].join(', ')}`);
  });
  return { valid, errors };
}

export function fromCsv(text: string) {
  const [head = [], ...rows] = parseCsv(text);
  const now = new Date().toISOString();
  return validate(rows.map((row) => {
    const o = Object.fromEntries(head.map((h, i) => [h, row[i] || undefined]));
    const list = (v?: string) => v?.split(';').map((x) => x.trim()).filter(Boolean);
    return { ...o, id: o.id ?? crypto.randomUUID(), acceptedAnswers: list(o.acceptedAnswers), options: list(o.options),
      linkedVerbIds: [], source: 'imported', createdAt: now, updatedAt: now };
  }));
}
