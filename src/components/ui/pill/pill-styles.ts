import { cn } from "@/lib/cn";

export type PillVariant = "dark" | "light" | "outline" | "glass";
export type PillSize = "sm" | "md" | "lg";
export type OrbPosition = "start" | "end";

/** Props visuales compartidas por PillButton y PillLink. */
export type PillStyleProps = {
  variant?: PillVariant;
  size?: PillSize;
  /** Ícono dentro de un orbe rosa, al inicio o al final del texto. */
  orb?: React.ReactNode;
  orbPosition?: OrbPosition;
  /** Ícono simple (sin orbe) antes del texto. */
  icon?: React.ReactNode;
  /** Ocupa todo el ancho disponible. */
  block?: boolean;
};

const VARIANT: Record<PillVariant, string> = {
  dark: "bg-ink text-white",
  light: "bg-white text-ink lift",
  outline: "border border-ink/15 text-ink",
  glass: "glass text-ink",
};

const HEIGHT: Record<PillSize, string> = {
  sm: "h-11 text-[15px]",
  md: "h-[52px] text-base",
  lg: "h-14 text-[17px]",
};

/* El padding depende del orbe: el círculo va pegado al borde (6px). */
const PADDING: Record<OrbPosition | "none", Record<PillSize, string>> = {
  none: { sm: "px-4", md: "px-5", lg: "px-6" },
  end: { sm: "pl-4 pr-1", md: "pl-5 pr-1.5", lg: "pl-6 pr-1.5" },
  start: { sm: "pl-1 pr-4", md: "pl-1.5 pr-[22px]", lg: "pl-1.5 pr-6" },
};

export const ORB_SIZE: Record<PillSize, number> = { sm: 36, md: 40, lg: 44 };

export function pillClassName({
  variant = "dark",
  size = "md",
  orb,
  orbPosition = "end",
  block,
  className,
}: PillStyleProps & { className?: string }) {
  const placement = orb ? orbPosition : "none";
  return cn(
    "pressable inline-flex shrink-0 items-center gap-3 rounded-full font-semibold whitespace-nowrap",
    VARIANT[variant],
    HEIGHT[size],
    PADDING[placement][size],
    placement === "end" && block ? "justify-between" : placement === "none" ? "justify-center" : "justify-start",
    block && "w-full",
    className,
  );
}
