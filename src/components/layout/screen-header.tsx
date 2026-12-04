/** Título grande de una pantalla de la app, con un elemento opcional a la derecha. */
export function ScreenHeader({ title, trailing }: { title: string; trailing?: React.ReactNode }) {
  return (
    <header className="relative flex items-center justify-between gap-3">
      <h1 className="large-title">{title}</h1>
      {trailing}
    </header>
  );
}
