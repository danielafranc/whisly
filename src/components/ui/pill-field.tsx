import { cn } from "@/lib/cn";
import { IconChip } from "./icon-chip";

const TONE = {
  white: "bg-white/80",
  pearl: "bg-pearl",
} as const;

type PillFieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
  /** Nombre accesible del campo (no se muestra: el placeholder hace de pista visual). */
  label: string;
  icon: React.ReactNode;
  /** Acción al final del campo (ej. "Pegar", "Olvidé"). */
  trailing?: React.ReactNode;
  tone?: keyof typeof TONE;
};

/** Campo de texto en forma de píldora: ícono + input + acción opcional. */
export function PillField({ label, icon, trailing, tone = "white", className, ...input }: PillFieldProps) {
  return (
    <div className={cn("pill-field", TONE[tone], className)}>
      <IconChip>{icon}</IconChip>
      <input aria-label={label} className={cn("bare-input h-full text-[17px]", !trailing && "pr-4")} {...input} />
      {trailing}
    </div>
  );
}
