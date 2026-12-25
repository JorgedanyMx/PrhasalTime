import { useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { useUi } from '../stores/ui';

export function Picker<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  const [open, setOpen] = useState(false);
  const close = () => { setOpen(false); useUi.setState({ overlay: null }); };
  return (
    <>
      <button aria-label={label} aria-haspopup="listbox" className="retro flex min-h-14 w-full items-center justify-between bg-white px-3 text-left text-black"
        onClick={() => { setOpen(true); useUi.setState({ overlay: close }); }}>
        <span><small className="block text-xs">{label}</small><b>{options.find(([v]) => v === value)?.[1]}</b></span><ChevronDown aria-hidden />
      </button>
      {open && (
        <div className="fixed inset-0 z-30 grid place-items-center bg-black/70 p-6" onClick={close}>
          <div role="listbox" aria-label={label} className="retro pop max-h-[70dvh] w-full max-w-sm overflow-auto bg-fuchsia-700 p-2 text-white" onClick={(e) => e.stopPropagation()}>
            <p className="font-toon p-2 text-2xl">{label}</p>
            {options.map(([v, text]) => (
              <button key={v} role="option" aria-selected={v === value} className={`flex min-h-12 w-full items-center justify-between border-t-2 border-black px-3 text-left ${v === value ? 'bg-cyan-300 text-black' : ''}`}
                onClick={() => { onChange(v); close(); }}>{text}{v === value && <Check aria-hidden />}</button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
