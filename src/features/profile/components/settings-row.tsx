import { IconChip } from "@/components/ui/icon-chip";
import { ChevronRight } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

type SettingsRowProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  icon: React.ReactNode;
  label: string;
  /** "danger" para acciones destructivas (rojo, sin flecha). */
  tone?: "default" | "danger";
};

/** Fila tocable de ajustes: ícono + texto (+ flecha si lleva a otra pantalla). */
export function SettingsRow({ icon, label, tone = "default", type = "button", className, ...rest }: SettingsRowProps) {
  const danger = tone === "danger";
  return (
    <button
      type={type}
      className={cn(
        "flex h-14 w-full items-center gap-3 pr-4 pl-3 text-left text-[17px] transition-colors active:bg-fill",
        danger && "text-danger",
        className,
      )}
      {...rest}
    >
      <IconChip size={36} tone={danger ? "danger" : "pearl"}>
        {icon}
      </IconChip>
      <span className="flex-1">{label}</span>
      {!danger && <ChevronRight size={16} strokeWidth={2.2} className="text-ink-3" />}
    </button>
  );
}
