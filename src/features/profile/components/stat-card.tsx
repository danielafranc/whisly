/** Número grande con su etiqueta (ej. "34 deseos"). */
export function StatCard({ value, label }: { value: number; label: string }) {
  return (
    <div className="card rounded-[22px] px-4 py-3.5">
      <p className="text-[26px] leading-[30px] font-bold tracking-[-0.02em]">{value}</p>
      <p className="mt-1 text-[13px] text-ink-2">{label}</p>
    </div>
  );
}
