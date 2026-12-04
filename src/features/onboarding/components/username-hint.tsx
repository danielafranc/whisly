import { cn } from "@/lib/cn";
import type { Availability } from "../hooks/use-username-availability";

const HINT: Record<Availability, { text: string; tone: string } | null> = {
  idle: null,
  checking: { text: "Buscando…", tone: "text-ink-2" },
  free: { text: "Disponible", tone: "text-reserved-ink" },
  taken: { text: "Ya está en uso", tone: "text-danger" },
  invalid: { text: "3 a 30 caracteres: letras, números, . o _", tone: "text-danger" },
};

/** Estado del @usuario debajo del campo (se anuncia a lectores de pantalla). */
export function UsernameHint({ availability }: { availability: Availability }) {
  const hint = HINT[availability];
  return (
    <p role="status" className={cn("min-h-5 px-4 text-[13px]", hint?.tone)}>
      {hint?.text}
    </p>
  );
}
