import { Check } from "@/components/ui/icons";

/** Píldora verde "Reservado" para deseos que ya tienen quien los regale. */
export function ReservedBadge() {
  return (
    <span className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-reserved px-3.5 text-[15px] font-semibold text-reserved-ink">
      <Check size={16} strokeWidth={2.4} />
      Reservado
    </span>
  );
}
