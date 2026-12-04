import { cn } from "@/lib/cn";

/**
 * Esfera rosa decorativa que asoma detrás del vidrio. La posición y el
 * tamaño los define quien la usa (ej. "right-0 top-24 size-30").
 */
export function DecorOrb({ className }: { className: string }) {
  return <span aria-hidden className={cn("bg-orb-decor pointer-events-none absolute rounded-full", className)} />;
}
