/** Esqueleto de la lista compartida mientras carga. */
export function SharedListSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-3.5">
      <div className="skeleton h-24 rounded-[32px]" />
      <div className="skeleton h-80 rounded-[28px]" />
    </div>
  );
}
