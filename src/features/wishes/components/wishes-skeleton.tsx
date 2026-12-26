/** Esqueleto de "Mis deseos" mientras cargan los datos. */
export function WishesSkeleton() {
  return (
    <div aria-hidden className="mt-4 flex flex-col gap-4">
      <div className="skeleton h-[88px] rounded-[32px]" />
      <div className="grid grid-cols-2 gap-3">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="skeleton aspect-4/5 rounded-[26px]" />
        ))}
      </div>
    </div>
  );
}
