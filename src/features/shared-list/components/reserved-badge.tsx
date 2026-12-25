import { Check } from "@/components/ui/icons";

/** Green pill on a reserved wish's card: "Reservado", or "Lo regalás vos" when the reservation is mine. */
export function ReservedBadge({ mine }: { mine: boolean }) {
  return (
    <span className="lift inline-flex h-7 items-center gap-1 rounded-full bg-reserved pr-2.5 pl-2 text-[13px] font-semibold text-reserved-ink">
      <Check size={13} strokeWidth={2.6} />
      {mine ? "Lo regalás vos" : "Reservado"}
    </span>
  );
}
