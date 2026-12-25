/** Esqueleto de la lista compartida mientras carga. */
export function SharedListSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-3.5">
      <div className="skeleton h-24 rounded-[32px]" />
      <div className="grid grid-cols-2 gap-3">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="skeleton aspect-4/5 rounded-[26px]" />
        ))}
      </div>
    </div>
  );
}
