import { useEffect, useRef } from 'react';

const values = [10, 20, 30, 40, 50];
export function Wheel({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (ref.current) ref.current.scrollTop = values.indexOf(value) * 56; }, []);
  return (
    <div className="relative mx-auto w-40">
      <div className="pointer-events-none absolute inset-x-0 top-14 h-14 rounded-xl border-4 border-particle" />
      <div ref={ref} aria-label="Meta diaria" className="h-42 snap-y snap-mandatory overflow-y-auto py-14"
        onScroll={(e) => { const v = values[Math.round(e.currentTarget.scrollTop / 56)]; if (v && v !== value) onChange(v); }}>
        {values.map((v) => <button key={v} onClick={() => { onChange(v); ref.current?.scrollTo?.({ top: values.indexOf(v) * 56, behavior: 'smooth' }); }} className={`font-toon block h-14 w-full snap-center text-4xl ${v === value ? 'text-particle' : 'text-slate-500'}`}>{v}</button>)}
      </div>
    </div>
  );
}
