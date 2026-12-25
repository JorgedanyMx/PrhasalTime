const c = ['#96d1cf', '#f88c72', '#3f2e31', '#fff6ec'];
/** Franja geométrica propia: cuartos de círculo, triángulos y rombos. */
export function Mosaic() {
  return (
    <svg viewBox="0 0 240 80" className="w-full rounded-xl" aria-hidden>
      {Array.from({ length: 12 }, (_, i) => (
        <g key={i} transform={`translate(${(i % 6) * 40} ${Math.floor(i / 6) * 40})`}>
          <rect width="40" height="40" fill={c[i % 2 ? 3 : 0]} />
          {i % 3 === 0 && <path d="M0 40A40 40 0 0 1 40 0V40Z" fill={c[1]} />}
          {i % 3 === 1 && <path d="M20 2 38 20 20 38 2 20Z" fill={c[i % 2 ? 2 : 1]} />}
          {i % 3 === 2 && <path d="M0 0H40L20 20ZM0 40H40L20 20Z" fill={c[2]} />}
        </g>
      ))}
    </svg>
  );
}
