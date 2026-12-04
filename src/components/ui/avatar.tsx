import { cn } from "@/lib/cn";
import { initials } from "@/lib/format";
import { toneFor } from "./tone";

/**
 * Avatar con iniciales sobre un degradado pastel (siempre el mismo para la
 * misma persona) y borde blanco. Es decorativo: el nombre se muestra al lado.
 */
export function Avatar({ name, size = 44, className }: { name: string; size?: number; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center rounded-full border-white font-semibold text-ink",
        size >= 80 ? "border-[3px]" : "border-2",
        toneFor(name),
        className,
      )}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.38) }}
    >
      {initials(name)}
    </span>
  );
}
