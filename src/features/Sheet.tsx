import { X } from 'lucide-react';

export function Sheet({ rows, errors, onClose }: { rows: string[][]; errors: string[]; onClose: () => void }) {
  const cell = 'border border-slate-300 px-2 py-1 whitespace-nowrap';
  const head = `${cell} bg-slate-200 font-bold`;
  return (
    <div role="dialog" aria-label="Vista previa" className="fixed inset-0 z-20 flex flex-col bg-white pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] text-black">
      <div className="flex items-center justify-between bg-green-800 p-2 text-white">
        <b>Vista previa · {rows.length - 1} filas</b>
        <button aria-label="Cerrar" className="size-12" onClick={onClose}><X className="mx-auto" /></button>
      </div>
      {errors.map((e) => <p key={e} className="bg-red-100 px-2 text-sm text-red-800">{e}</p>)}
      <div className="flex-1 overflow-auto">
        <table className="border-collapse text-sm">
          <thead><tr><th className={head} />{rows[0]?.map((_, i) => <th key={i} className={head}>{String.fromCharCode(65 + i)}</th>)}</tr></thead>
          <tbody>{rows.map((r, n) => <tr key={n}><th className={head}>{n + 1}</th>{r.map((c, i) => <td key={i} className={`${cell} ${n === 0 ? 'font-bold' : ''}`}>{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}
