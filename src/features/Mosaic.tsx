const c = { coral: '#ff9d88', mint: '#aee3cb', yellow: '#ffe19a', lilac: '#d6c6ea', blue: '#aedcf2', ink: '#382a46', white: '#fdf8f1' };
const bg = [c.yellow, c.lilac, c.mint, c.blue, c.coral, c.white];
/** Mosaico propio de 40×40 por pieza, con motivos de idiomas. */
const art = [
  <><circle cx="16" cy="18" r="11" fill={c.coral} /><circle cx="27" cy="25" r="9" fill={c.blue} /><text x="8" y="22" fontSize="11" fontWeight="700" fill={c.ink}>Aa</text></>,
  <><path d="M20 2 38 20 20 38 2 20Z" fill={c.white} /><text x="14" y="26" fontSize="16" fill={c.ink}>ñ</text></>,
  <><circle cx="20" cy="20" r="15" fill={c.blue} /><path d="M20 5c-11 9-11 21 0 30 11-9 11-21 0-30zM5 20h30" fill="none" stroke={c.ink} strokeWidth="2" /></>,
  <><path d="M6 10q8-3 14 2v20q-6-4-14-2zM34 10q-8-3-14 2v20q6-4 14-2z" fill={c.white} /><rect x="19" y="12" width="2" height="21" fill={c.ink} /></>,
  <><path d="M10 26v-6a10 10 0 0 1 20 0v6" fill="none" stroke={c.ink} strokeWidth="3" /><rect x="6" y="22" width="8" height="12" rx="4" fill={c.yellow} /><rect x="26" y="22" width="8" height="12" rx="4" fill={c.yellow} /></>,
  <><path d="M0 40A40 40 0 0 1 40 0V40Z" fill={c.lilac} /><text x="12" y="30" fontSize="24" fontWeight="700" fill={c.ink}>”</text></>,
];
export function Tile({ n }: { n: number }) {
  return <svg viewBox="0 0 40 40" className="size-16 shrink-0" aria-hidden="true"><rect width="40" height="40" fill={bg[n % 6]} />{art[n % 6]}</svg>;
}
export function Mosaic() {
  return (
    <svg viewBox="0 0 240 80" className="w-full" aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) => {
        const n = i < 6 ? i : (i + 3) % 6;
        return <g key={i} transform={`translate(${(i % 6) * 40} ${i < 6 ? 0 : 40})`}><rect width="40" height="40" fill={bg[(i + Math.floor(i / 6) * 2) % 6]} />{art[n]}</g>;
      })}
    </svg>
  );
}
