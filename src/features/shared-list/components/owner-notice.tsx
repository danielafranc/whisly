import { PillLink } from "@/components/ui/pill/pill-link";

/** Aviso para la dueña cuando mira su propia lista (las reservas no se ven). */
export function OwnerNotice() {
  return (
    <div className="relative flex items-center gap-3 rounded-full bg-ink py-1.5 pr-1.5 pl-5 text-white">
      <p className="flex-1 text-[15px] font-medium">Así ven tu lista</p>
      <PillLink href="/dashboard" variant="light" size="sm">
        Editar
      </PillLink>
    </div>
  );
}
