import { cn } from "@/lib/cn";
import { IconChip } from "./icon-chip";

const TONE = {
  white: "bg-white/80",
  pearl: "bg-pearl",
} as const;

type PillFieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  icon: React.ReactNode;
  trailing?: React.ReactNode;
  tone?: keyof typeof TONE;
};

export function PillField({ label, icon, trailing, tone = "white", className, ...input }: PillFieldProps) {
  return (
    <div className={cn("pill-field", TONE[tone], className)}>
      <IconChip>{icon}</IconChip>
      <input aria-label={label} className="bare-input h-full text-[17px]" {...input} />
      {trailing}
    </div>
  );
}
