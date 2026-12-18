import { cn } from "@/lib/cn";

export function Orb({ size = 44, className, children }: { size?: number; className?: string; children: React.ReactNode }) {
  return (
    <span
      aria-hidden
      className={cn("bg-orb grid shrink-0 place-items-center rounded-full text-white", className)}
      style={{ width: size, height: size }}
    >
      {children}
    </span>
  );
}
