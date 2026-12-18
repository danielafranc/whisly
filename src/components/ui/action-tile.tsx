import { cn } from "@/lib/cn";

type ActionTileProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  icon: React.ReactNode;
  label: string;
};

export function ActionTile({ icon, label, className, type = "button", ...rest }: ActionTileProps) {
  return (
    <button
      type={type}
      className={cn(
        "pressable lift flex min-w-0 flex-1 flex-col items-center gap-2 rounded-[26px] bg-white/80 px-3 pt-3.5 pb-3",
        className,
      )}
      {...rest}
    >
      {icon}
      <span className="max-w-full truncate text-[15px] font-semibold">{label}</span>
    </button>
  );
}
