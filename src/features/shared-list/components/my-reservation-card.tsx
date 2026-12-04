import { Check } from "@/components/ui/icons";

/** "Lo regalás vos": la reserva propia, con la opción de deshacerla. */
export function MyReservationCard({ onUndo, busy }: { onUndo: () => void; busy: boolean }) {
  return (
    <div className="flex animate-pop items-center gap-3 rounded-3xl bg-reserved p-3 pl-4">
      <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-reserved-ink">
        <Check size={22} strokeWidth={2.4} />
      </span>
      <span className="flex-1 font-semibold text-reserved-ink">Lo regalás vos</span>
      <button
        type="button"
        onClick={onUndo}
        disabled={busy}
        className="pressable h-11 rounded-full bg-white px-4 text-[15px] font-semibold text-ink"
      >
        {busy ? "…" : "Deshacer"}
      </button>
    </div>
  );
}
