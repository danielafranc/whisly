import { cn } from "@/lib/cn";

const TONE = {
  white: "bg-white text-ink lift",
  pearl: "bg-pearl text-ink",
  danger: "bg-danger-soft text-danger",
} as const;

/** Círculo con un ícono adentro (decorativo), al inicio de campos y filas. */
export function IconChip({
  size = 44,
  tone = "white",
  children,
}: {
  size?: number;
  tone?: keyof typeof TONE;
  children: React.ReactNode;
}) {
  return (
    <span
      aria-hidden
      className={cn("grid shrink-0 place-items-center rounded-full", TONE[tone])}
      style={{ width: size, height: size }}
    >
      {children}
    </span>
  );
}
