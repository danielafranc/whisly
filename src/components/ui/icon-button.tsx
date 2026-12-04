import { cn } from "@/lib/cn";

const TONE = {
  fill: "bg-fill text-ink",
  white: "bg-white text-ink lift",
} as const;

type IconButtonProps = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "aria-label"> & {
  /** Texto accesible obligatorio: el botón solo muestra un ícono. */
  label: string;
  tone?: keyof typeof TONE;
};

/** Botón circular de 44px (tamaño táctil mínimo de iOS) con un solo ícono. */
export function IconButton({ label, tone = "fill", className, type = "button", children, ...rest }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      className={cn("pressable grid size-11 shrink-0 place-items-center rounded-full", TONE[tone], className)}
      {...rest}
    >
      {children}
    </button>
  );
}
