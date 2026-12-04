/** Marca: moño de trazo fino. Decorativo; el nombre accesible lo da quien lo usa. */
export function BowMark({ width = 44, strokeWidth = 1.8 }: { width?: number; strokeWidth?: number }) {
  return (
    <svg
      width={width}
      height={(width * 28) / 40}
      viewBox="0 0 40 28"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M20 11C16 5 6 1 4 5s2 11 16 6z" />
      <path d="M20 11c4-6 14-10 16-6s-2 11-16 6z" />
      <circle cx="20" cy="11" r="2.4" />
      <path d="M18.5 13 13 25M21.5 13 27 25" />
    </svg>
  );
}
