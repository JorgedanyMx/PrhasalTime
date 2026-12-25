const options: [string, string, string[]][] = [
  ['idiomas', 'Idiomas', ['#b9e6d2', '#ffe5a3', '#ffc4b3']], ['lavanda', 'Lavanda', ['#f6efff', '#d9c8ec', '#ffc4b3']],
  ['durazno', 'Durazno', ['#fff3e6', '#ffcdbd', '#ffe19a']], ['cielo', 'Cielo', ['#d9d0f0', '#cbe8f8', '#b9e6d2']],
];
export function Palettes({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const current = options.some(([id]) => id === value) ? value : 'idiomas';
  return (
    <div className="grid grid-cols-2 gap-3">
      {options.map(([id, name, colors]) => (
        <button key={id} aria-pressed={current === id} className={`retro bg-slate-900 p-3 ${current === id ? 'ring-4 ring-ink' : ''}`} onClick={() => onChange(id)}>
          <span className="flex h-8 overflow-hidden rounded-full">{colors.map((c) => <i key={c} className="flex-1" style={{ background: c }} />)}</span>{name}
        </button>
      ))}
    </div>
  );
}
